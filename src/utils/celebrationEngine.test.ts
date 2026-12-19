import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAchievementProgressMap,
  dequeueCelebration,
  enqueueCelebrations,
  getExactStreakMilestone,
  getRarityTheme,
  getStreakMilestoneForDays,
  mergeAchievementDefinitions,
  STREAK_MILESTONES,
  type CelebrationEvent,
} from './celebrationEngine';
import { createEmptyStudentProgress } from './studentProgressSanitizer';
import { DEFAULT_ACHIEVEMENT_DEFINITIONS } from '../data/sscChallengeData';
import { evaluateLocalBadges } from './localGamification';
import { INITIAL_PLATFORM_CONTENT } from '../data/sscSeedData';

test('all 5 rarity themes exist with ascending tier ranks and particle budgets', () => {
  const ranks = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'].map(
    (r) => getRarityTheme(r as 'COMMON').tierRank
  );
  assert.deepEqual(ranks, [1, 2, 3, 4, 5]);
  assert.ok(getRarityTheme('MYTHIC').particleCount > getRarityTheme('LEGENDARY').particleCount);
  assert.ok(getRarityTheme('LEGENDARY').particleCount > getRarityTheme('EPIC').particleCount);
  assert.ok(getRarityTheme('EPIC').particleCount > getRarityTheme('RARE').particleCount);
  assert.ok(getRarityTheme('RARE').particleCount > getRarityTheme('COMMON').particleCount);
});

test('streak milestones cover 3, 7, 15, 30, 50, and 100 with increasing intensity', () => {
  assert.deepEqual([...STREAK_MILESTONES], [3, 7, 15, 30, 50, 100]);
  assert.equal(getStreakMilestoneForDays(0), null);
  assert.equal(getStreakMilestoneForDays(2), null);
  assert.equal(getExactStreakMilestone(3)?.days, 3);
  assert.equal(getExactStreakMilestone(5), null);
  assert.equal(getStreakMilestoneForDays(9)?.days, 7);
  assert.equal(getStreakMilestoneForDays(100)?.days, 100);
  assert.ok(
    (getExactStreakMilestone(100)?.intensity || 0) >
      (getExactStreakMilestone(30)?.intensity || 0)
  );
});

test('FIFO celebration queue never duplicates dedupeKeys and dequeues one by one', () => {
  const ev1: CelebrationEvent = {
    id: 'a1',
    dedupeKey: 'ach:first-step',
    type: 'achievement',
    badge: { id: 'first-step', unlockedAt: 1000 },
    definition: DEFAULT_ACHIEVEMENT_DEFINITIONS[0],
    xpReward: 25,
  };
  const ev1Dup: CelebrationEvent = { ...ev1, id: 'a1-dup' };
  const ev2: CelebrationEvent = {
    id: 'a2',
    dedupeKey: 'ach:first-chapter',
    type: 'achievement',
    badge: { id: 'first-chapter', unlockedAt: 2000 },
    definition: DEFAULT_ACHIEVEMENT_DEFINITIONS[1],
    xpReward: 25,
  };

  let q = enqueueCelebrations([], [ev1, ev1Dup, ev2]);
  assert.equal(q.length, 2);

  // Deduplicating against an existing ledger key blocks replay
  const qBlocked = enqueueCelebrations(q, [
    {
      id: 's1',
      dedupeKey: 'streak:3',
      type: 'streak-milestone',
      streakDays: 3,
      milestone: getExactStreakMilestone(3)!,
    },
  ], new Set(['streak:3']));
  assert.equal(qBlocked.length, 2);

  const first = dequeueCelebration(q);
  assert.equal(first.active?.id, 'a1');
  assert.equal(first.remaining.length, 1);

  const second = dequeueCelebration(first.remaining);
  assert.equal(second.active?.id, 'a2');
  assert.equal(second.remaining.length, 0);

  const third = dequeueCelebration(second.remaining);
  assert.equal(third.active, null);
});

test('mergeAchievementDefinitions keeps legacy server defs and enriches them with rarity and XP', () => {
  const legacyServerDefs = [
    {
      id: 'first-step' as const,
      title: 'Custom First Step',
      description: 'Server description',
      conditionLabel: '1 quiz completed',
      targetValue: 1,
      enabled: true,
    },
  ];
  const merged = mergeAchievementDefinitions(legacyServerDefs);
  assert.equal(merged.length, DEFAULT_ACHIEVEMENT_DEFINITIONS.length);
  const first = merged.find((d) => d.id === 'first-step');
  assert.equal(first?.title, 'Custom First Step');
  assert.equal(first?.rarity, 'COMMON');
  assert.equal(first?.xpReward, 25);
});

test('achievement progress map reflects real zero-start and partial progress accurately', () => {
  const empty = createEmptyStudentProgress();
  const defs = mergeAchievementDefinitions();
  const mapEmpty = computeAchievementProgressMap(empty, defs, 0);
  assert.equal(mapEmpty['first-chapter'].pct, 0);
  assert.equal(mapEmpty['chapter-scholar'].label, '0 / 10 chapters');

  const partial = createEmptyStudentProgress();
  partial.completedChapterIds = ['m1-1', 'm1-2', 's1-1'];
  partial.dailyQuizHistory = [
    {
      id: 'dq1',
      dateKey: '2026-12-19',
      score: 8,
      total: 10,
      accuracyPct: 80,
      timeSpentSeconds: 90,
      xpEarned: 80,
      rewardClaimed: true,
      answers: {},
      questionIds: [],
      completedAt: Date.now(),
    },
  ];
  const mapPartial = computeAchievementProgressMap(partial, defs, 4);
  assert.equal(mapPartial['first-chapter'].pct, 100);
  assert.equal(mapPartial['chapter-scholar'].pct, 30);
  assert.equal(mapPartial['streak-7'].current, 4);
  assert.equal(mapPartial['perfect-champion'].label, 'Best: 80% / 100%');
});

test('evaluateLocalBadges grants achievement XP strictly once and prevents duplicate unlocks', () => {
  const progress = createEmptyStudentProgress();
  progress.completedChapterIds = ['m1-1'];

  const firstRun = evaluateLocalBadges(progress, INITIAL_PLATFORM_CONTENT);
  assert.equal(firstRun.some((b) => b.id === 'first-chapter'), true);
  const xpAfterFirst = progress.totalXp || 0;
  assert.equal(xpAfterFirst, 25);
  assert.ok(progress.rewardedAchievementIds?.includes('first-chapter'));

  // Re-evaluating the same progress must NOT unlock again or grant duplicate XP
  const secondRun = evaluateLocalBadges(progress, INITIAL_PLATFORM_CONTENT);
  assert.equal(secondRun.length, 0);
  assert.equal(progress.totalXp, 25);
});
