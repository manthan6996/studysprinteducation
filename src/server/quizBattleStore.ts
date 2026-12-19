import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  DifficultyLevel,
  PlatformContent,
  QuizBattleParticipant,
  QuizBattleRoom,
} from '../types/ssc.ts';

interface QuizBattlesDatabase {
  rooms: QuizBattleRoom[];
}

function atomicWriteJson(targetPath: string, data: unknown): void {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${targetPath}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

function generateBattleCode(existingCodes: Set<string>): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 25; attempt += 1) {
    let code = '';
    for (let i = 0; i < 6; i += 1) {
      code += chars[crypto.randomInt(0, chars.length)];
    }
    if (!existingCodes.has(code)) return code;
  }
  return `B${Date.now().toString(36).toUpperCase().slice(-5)}`;
}

export function createQuizBattleStore(dataDir: string) {
  const battlesPath = path.resolve(dataDir, 'quiz-battles.json');

  function loadDb(): QuizBattlesDatabase {
    try {
      if (!fs.existsSync(battlesPath)) {
        return { rooms: [] };
      }
      const raw = fs.readFileSync(battlesPath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<QuizBattlesDatabase>;
      if (!parsed || !Array.isArray(parsed.rooms)) {
        return { rooms: [] };
      }
      return { rooms: parsed.rooms.slice(0, 120) };
    } catch {
      return { rooms: [] };
    }
  }

  function saveDb(db: QuizBattlesDatabase): void {
    atomicWriteJson(battlesPath, { rooms: db.rooms.slice(0, 120) });
  }

  function createRoom(input: {
    hostId: string;
    hostDisplayName: string;
    subjectId: string;
    difficulty: DifficultyLevel | 'All';
    durationSeconds: number;
    content: PlatformContent;
  }): { ok: true; room: QuizBattleRoom } | { ok: false; status: number; error: string } {
    const mcqs = input.content.questions.filter(
      (q) =>
        q.kind === 'mcq' &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        typeof q.correctOptionIndex === 'number'
    );

    let pool = mcqs.filter((q) => {
      if (input.subjectId !== 'all' && q.subjectId !== input.subjectId) return false;
      if (input.difficulty !== 'All' && q.difficulty !== input.difficulty) return false;
      return true;
    });

    if (pool.length < 5 && input.subjectId !== 'all') {
      pool = mcqs.filter((q) => q.subjectId === input.subjectId);
    }
    if (pool.length < 5) {
      pool = mcqs;
    }

    const shuffled = [...pool].sort(() => crypto.randomInt(-1, 2));
    const questionIds = shuffled.slice(0, 5).map((q) => q.id);
    if (questionIds.length === 0) {
      return { ok: false, status: 400, error: 'No battle MCQs available right now.' };
    }

    const db = loadDb();
    const existingCodes = new Set(db.rooms.map((r) => r.code));
    const code = generateBattleCode(existingCodes);

    const room: QuizBattleRoom = {
      code,
      subjectId: input.subjectId || 'all',
      difficulty: input.difficulty === 'All' ? 'Medium' : input.difficulty,
      durationSeconds: Math.max(45, Math.min(300, Math.floor(input.durationSeconds) || 90)),
      questionIds,
      createdAt: Date.now(),
      createdBy: input.hostId,
      status: 'waiting',
      participants: [
        {
          studentId: input.hostId,
          displayName: input.hostDisplayName,
          joinedAt: Date.now(),
        },
      ],
    };

    db.rooms.unshift(room);
    saveDb(db);
    return { ok: true, room };
  }

  function joinRoom(input: {
    code: string;
    studentId: string;
    displayName: string;
  }): { ok: true; room: QuizBattleRoom } | { ok: false; status: number; error: string } {
    const cleanCode = input.code.trim().toUpperCase();
    const db = loadDb();
    const idx = db.rooms.findIndex((r) => r.code === cleanCode);
    if (idx === -1) {
      return { ok: false, status: 404, error: 'Battle room code not found.' };
    }

    const room = db.rooms[idx];
    const alreadyIn = room.participants.some((p) => p.studentId === input.studentId);
    if (alreadyIn) {
      return { ok: true, room };
    }

    if (room.status === 'completed' || room.participants.length >= 2) {
      return {
        ok: false,
        status: 409,
        error: 'This Quiz Battle room already has 2 challengers or has finished.',
      };
    }

    const challenger: QuizBattleParticipant = {
      studentId: input.studentId,
      displayName: input.displayName,
      joinedAt: Date.now(),
    };
    room.participants.push(challenger);
    room.status = 'active';
    db.rooms[idx] = room;
    saveDb(db);
    return { ok: true, room };
  }

  function submitAnswers(input: {
    code: string;
    studentId: string;
    answers: Record<string, number>;
    timeTakenSeconds: number;
    content: PlatformContent;
  }): { ok: true; room: QuizBattleRoom } | { ok: false; status: number; error: string } {
    const cleanCode = input.code.trim().toUpperCase();
    const db = loadDb();
    const idx = db.rooms.findIndex((r) => r.code === cleanCode);
    if (idx === -1) {
      return { ok: false, status: 404, error: 'Battle room not found.' };
    }

    const room = db.rooms[idx];
    const pIdx = room.participants.findIndex((p) => p.studentId === input.studentId);
    if (pIdx === -1) {
      return { ok: false, status: 403, error: 'You have not joined this battle room.' };
    }

    const existingP = room.participants[pIdx];
    if (existingP.submittedAt) {
      return { ok: true, room };
    }

    const byId = new Map(input.content.questions.map((q) => [q.id, q]));
    let score = 0;
    for (const qId of room.questionIds) {
      const q = byId.get(qId);
      if (q && typeof q.correctOptionIndex === 'number' && input.answers?.[qId] === q.correctOptionIndex) {
        score += 1;
      }
    }

    const total = room.questionIds.length;
    const accuracyPct = total > 0 ? Math.round((score / total) * 100) : 0;

    room.participants[pIdx] = {
      ...existingP,
      submittedAt: Date.now(),
      answers: input.answers,
      score,
      total,
      accuracyPct,
      timeTakenSeconds: Math.max(
        1,
        Math.min(room.durationSeconds, Math.round(input.timeTakenSeconds || room.durationSeconds))
      ),
    };

    const allSubmitted =
      room.participants.length >= 2 && room.participants.every((p) => typeof p.submittedAt === 'number');

    if (allSubmitted) {
      room.status = 'completed';
      const [p1, p2] = room.participants;
      const s1 = p1.score ?? 0;
      const s2 = p2.score ?? 0;
      if (s1 > s2) {
        room.winnerStudentId = p1.studentId;
      } else if (s2 > s1) {
        room.winnerStudentId = p2.studentId;
      } else {
        const t1 = p1.timeTakenSeconds ?? room.durationSeconds;
        const t2 = p2.timeTakenSeconds ?? room.durationSeconds;
        if (t1 < t2) room.winnerStudentId = p1.studentId;
        else if (t2 < t1) room.winnerStudentId = p2.studentId;
        else room.winnerStudentId = 'draw';
      }
    }

    db.rooms[idx] = room;
    saveDb(db);
    return { ok: true, room };
  }

  function getRoom(code: string): QuizBattleRoom | null {
    const cleanCode = code.trim().toUpperCase();
    const db = loadDb();
    return db.rooms.find((r) => r.code === cleanCode) || null;
  }

  function listRoomsForStudent(studentId: string): QuizBattleRoom[] {
    const db = loadDb();
    return db.rooms
      .filter((r) => r.participants.some((p) => p.studentId === studentId))
      .slice(0, 20);
  }

  return {
    createRoom,
    joinRoom,
    submitAnswers,
    getRoom,
    listRoomsForStudent,
  };
}
