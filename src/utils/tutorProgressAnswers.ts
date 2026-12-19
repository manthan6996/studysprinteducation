import type { StudentStatsSummary } from '../types/ssc.ts';
import type { DashboardMetrics, SmartAlert, StudySession } from '../types/study.ts';
import { CONFIDENCE_LABELS, diffDaysFromToday, formatDuration, formatHours } from './studyLogic.ts';

export type TutorLanguage = 'English' | 'Marathi' | 'Hindi';

export type TutorQuestionId =
  | 'weekly-summary'
  | 'goal-track'
  | 'weakest-subject'
  | 'most-studied'
  | 'next-3-days'
  | 'quiz-xp-streak'
  | 'chapters-progress'
  | 'revision-tip';

export interface TutorPresetQuestion {
  id: TutorQuestionId;
  labels: Record<TutorLanguage, string>;
}

export interface TutorProgressSnapshot {
  sessions: StudySession[];
  metrics: DashboardMetrics;
  alerts: SmartAlert[];
  stats: StudentStatsSummary;
  subjectContext?: string;
  chapterContext?: string;
}

export const TUTOR_PRESET_QUESTIONS: TutorPresetQuestion[] = [
  {
    id: 'weekly-summary',
    labels: {
      English: 'How is my weekly progress?',
      Marathi: 'माझी या आठवड्याची प्रगती कशी आहे?',
      Hindi: 'मेरी इस सप्ताह की प्रगति कैसी है?',
    },
  },
  {
    id: 'goal-track',
    labels: {
      English: 'Am I on track for my weekly goal?',
      Marathi: 'माझे साप्ताहिक उद्दिष्ट पूर्ण होईल का?',
      Hindi: 'क्या मैं अपने साप्ताहिक लक्ष्य पर हूँ?',
    },
  },
  {
    id: 'weakest-subject',
    labels: {
      English: 'Which subject needs the most attention?',
      Marathi: 'कोणत्या विषयावर जास्त लक्ष द्यावे?',
      Hindi: 'किस विषय पर सबसे ज़्यादा ध्यान देना चाहिए?',
    },
  },
  {
    id: 'most-studied',
    labels: {
      English: 'Which subject did I study most this week?',
      Marathi: 'या आठवड्यात मी कोणता विषय सर्वाधिक अभ्यासला?',
      Hindi: 'इस सप्ताह मैंने कौन-सा विषय सबसे अधिक पढ़ा?',
    },
  },
  {
    id: 'next-3-days',
    labels: {
      English: 'What should I study in the next 3 days?',
      Marathi: 'पुढील ३ दिवसांत मी काय अभ्यास करू?',
      Hindi: 'अगले 3 दिनों में मुझे क्या पढ़ना चाहिए?',
    },
  },
  {
    id: 'quiz-xp-streak',
    labels: {
      English: 'How are my quiz scores, XP & streak?',
      Marathi: 'माझे क्विझ गुण, XP आणि स्ट्रीक कसे आहेत?',
      Hindi: 'मेरे क्विज़ स्कोर, XP और स्ट्रीक कैसे हैं?',
    },
  },
  {
    id: 'chapters-progress',
    labels: {
      English: 'How many SSC chapters have I completed?',
      Marathi: 'मी किती SSC प्रकरणे पूर्ण केली आहेत?',
      Hindi: 'मैंने कितने SSC अध्याय पूरे किए हैं?',
    },
  },
  {
    id: 'revision-tip',
    labels: {
      English: 'Give me a tip from my recent sessions',
      Marathi: 'माझ्या अभ्यासानुसार एक उपयुक्त टीप द्या',
      Hindi: 'मेरी पढ़ाई के अनुसार एक उपयोगी टिप दें',
    },
  },
];

function getInactiveSubject(sessions: StudySession[]): { subject: string; daysAgo: number } | null {
  const latestBySubject = new Map<string, string>();
  for (const s of sessions) {
    const key = s.subject.trim();
    const cur = latestBySubject.get(key);
    if (!cur || s.date > cur) latestBySubject.set(key, s.date);
  }
  let top: { subject: string; daysAgo: number } | null = null;
  for (const [subject, lastDate] of latestBySubject.entries()) {
    const daysAgo = diffDaysFromToday(lastDate);
    if (daysAgo !== null && daysAgo >= 3) {
      if (!top || daysAgo > top.daysAgo) top = { subject, daysAgo };
    }
  }
  return top;
}

export function buildWeeklyProgressAnswer(
  questionId: TutorQuestionId,
  snapshot: TutorProgressSnapshot,
  language: TutorLanguage
): string {
  const { sessions, metrics, stats, subjectContext, chapterContext } = snapshot;
  const hrsText = formatHours(metrics.last7DaysHours);
  const minsText = formatDuration(metrics.last7DaysMinutes);
  const goalSet = metrics.weeklyGoalHours > 0;
  const goalText = formatHours(metrics.weeklyGoalHours);
  const remText = formatHours(metrics.remainingHours);
  const pct = Math.round(metrics.goalProgressPct);
  const topSubject = metrics.subjectChartData[0] ?? null;
  const weakest = metrics.weakestSubject;
  const inactive = getInactiveSubject(sessions);
  const avgDailyMins = Math.round(metrics.last7DaysMinutes / 7);
  const totalChapters = stats.totalChapters ?? 60;
  const contextLine =
    subjectContext && chapterContext
      ? language === 'Marathi'
        ? `\nनिवडलेला विषय: ${subjectContext} — ${chapterContext}`
        : language === 'Hindi'
          ? `\nचुना गया विषय: ${subjectContext} — ${chapterContext}`
          : `\nFocused topic: ${subjectContext} — ${chapterContext}`
      : subjectContext
        ? language === 'Marathi'
          ? `\nनिवडलेला विषय: ${subjectContext}`
          : language === 'Hindi'
            ? `\nचुना गया विषय: ${subjectContext}`
            : `\nFocused subject: ${subjectContext}`
        : '';

  switch (questionId) {
    case 'weekly-summary': {
      if (metrics.last7DaysSessionCount === 0) {
        if (language === 'Marathi') {
          return `गेल्या ७ दिवसांत तुम्ही अजून कोणतेही अभ्यास सत्र नोंदवलेले नाही (0 तास, 0 सत्रे).\n• आज किमान ३०–४५ मिनिटांचे पहिले सत्र नोंदवा.\n• तुमचे पूर्ण झालेले प्रकरणे: ${stats.completedChapters}/${totalChapters} (${stats.learningProgressPct}%).${contextLine}`;
        }
        if (language === 'Hindi') {
          return `पिछले 7 दिनों में आपने अभी तक कोई अध्ययन सत्र दर्ज नहीं किया है (0 घंटे, 0 सत्र).\n• आज कम से कम 30–45 मिनट का पहला सत्र दर्ज करें।\n• पूरे किए गए अध्याय: ${stats.completedChapters}/${totalChapters} (${stats.learningProgressPct}%).${contextLine}`;
        }
        return `You have not logged any study sessions in the last 7 days yet (0 hrs, 0 sessions).\n• Start with one focused 30–45 minute session today.\n• Chapters completed so far: ${stats.completedChapters}/${totalChapters} (${stats.learningProgressPct}%).\n• Quizzes done: ${stats.quizzesCompleted} · Streak: ${stats.streakDays} days.${contextLine}`;
      }
      if (language === 'Marathi') {
        return `या आठवड्यातील तुमची प्रगती:\n• एकूण अभ्यास: ${minsText} (${hrsText} तास)\n• नोंदवलेली सत्रे: ${metrics.last7DaysSessionCount}\n• दैनंदिन सरासरी: ${formatDuration(avgDailyMins)}/दिवस\n• साप्ताहिक उद्दिष्ट: ${goalSet ? `${pct}% (${goalText} तासांपैकी)` : 'अजून सेट नाही'}\n• सर्वाधिक अभ्यासलेला विषय: ${topSubject ? `${topSubject.subject} (${formatDuration(topSubject.minutes)})` : '—'}${contextLine}`;
      }
      if (language === 'Hindi') {
        return `इस सप्ताह की आपकी प्रगति:\n• कुल पढ़ाई: ${minsText} (${hrsText} घंटे)\n• दर्ज सत्र: ${metrics.last7DaysSessionCount}\n• दैनिक औसत: ${formatDuration(avgDailyMins)}/दिन\n• साप्ताहिक लक्ष्य: ${goalSet ? `${pct}% (${goalText} घंटे में से)` : 'सेट नहीं है'}\n• सबसे अधिक पढ़ा गया विषय: ${topSubject ? `${topSubject.subject} (${formatDuration(topSubject.minutes)})` : '—'}${contextLine}`;
      }
      return `Your last 7 days summary:\n• Total studied: ${minsText} (${hrsText} hrs)\n• Sessions logged: ${metrics.last7DaysSessionCount}\n• Daily average: ${formatDuration(avgDailyMins)}/day\n• Weekly goal: ${goalSet ? `${pct}% of ${goalText} hrs` : 'Not set yet'}\n• Top subject: ${topSubject ? `${topSubject.subject} (${formatDuration(topSubject.minutes)})` : '—'}${contextLine}`;
    }

    case 'goal-track': {
      if (!goalSet) {
        if (language === 'Marathi') {
          return `तुम्ही अजून साप्ताहिक उद्दिष्ट सेट केलेले नाही.\n• डॅशबोर्डवरील 'Your Weekly Goal' कार्डमध्ये जाऊन तुमचे उद्दिष्ट (उदा. 8 किंवा 10 तास) सेट करा.\n• या आठवड्यात आतापर्यंत: ${minsText}.`;
        }
        if (language === 'Hindi') {
          return `आपने अभी तक साप्ताहिक लक्ष्य सेट नहीं किया है।\n• डैशबोर्ड पर 'Your Weekly Goal' कार्ड में जाकर अपना लक्ष्य (जैसे 8 या 10 घंटे) सेट करें।\n• इस सप्ताह अब तक: ${minsText}.`;
        }
        return `You haven't set a weekly goal yet.\n• Open 'Your Weekly Goal' on the Dashboard and set a realistic target (for example, 8–10 hours).\n• Logged so far this week: ${minsText}.`;
      }
      if (metrics.remainingHours <= 0) {
        if (language === 'Marathi') {
          return `अभिनंदन! तुम्ही ${goalText} तासांचे साप्ताहिक उद्दिष्ट पूर्ण केले आहे (${hrsText} तास पूर्ण · ${pct}%).\nआता कमकुवत विषयांच्या पुनरावृत्तीसाठी किंवा मॉक टेस्टसाठी अतिरिक्त वेळ वापरा.`;
        }
        if (language === 'Hindi') {
          return `बधाई हो! आपने ${goalText} घंटे का साप्ताहिक लक्ष्य पूरा कर लिया है (${hrsText} घंटे पूर्ण · ${pct}%).\nअब कमज़ोर विषयों के रिवीज़न या मॉक टेस्ट पर ध्यान दें।`;
        }
        return `Great work! You have reached your ${goalText}-hour weekly goal (${hrsText} hrs logged · ${pct}%).\nUse any extra time this week for weak-topic revision or a timed practice test.`;
      }
      const perDayFor3Days = Math.ceil((metrics.remainingHours * 60) / 3);
      if (language === 'Marathi') {
        return `तुम्ही सध्या ${pct}% उद्दिष्टावर आहात (${hrsText} / ${goalText} तास).\n• उर्वरित वेळ: ${remText} तास.\n• पुढील ३ दिवसांत रोज सुमारे ${formatDuration(perDayFor3Days)} अभ्यास केल्यास उद्दिष्ट पूर्ण होईल.`;
      }
      if (language === 'Hindi') {
        return `आप अभी ${pct}% लक्ष्य पर हैं (${hrsText} / ${goalText} घंटे)।\n• शेष समय: ${remText} घंटे।\n• अगले 3 दिनों में रोज़ लगभग ${formatDuration(perDayFor3Days)} पढ़ने से लक्ष्य पूरा हो जाएगा।`;
      }
      return `You are at ${pct}% of your weekly goal (${hrsText} / ${goalText} hrs).\n• Remaining: ${remText} hrs.\n• Studying about ${formatDuration(perDayFor3Days)} per day for the next 3 days will complete your goal.`;
    }

    case 'weakest-subject': {
      if (!weakest) {
        if (language === 'Marathi') {
          return `कमकुवत विषय ओळखण्यासाठी अजून कोणताही अभ्यास सत्र डेटा उपलब्ध नाही.\nअभ्यास सत्र नोंदवताना तुमचा आत्मविश्वास (1–5) निवडा — कमी गुण असलेला विषय आपोआप येथे दिसेल.${contextLine}`;
        }
        if (language === 'Hindi') {
          return `कमज़ोर विषय पहचानने के लिए अभी कोई अध्ययन सत्र डेटा उपलब्ध नहीं है।\nसत्र दर्ज करते समय अपना आत्मविश्वास (1–5) चुनें — सबसे कम स्कोर वाला विषय यहाँ दिखेगा।${contextLine}`;
        }
        return `No study sessions logged yet to detect your weakest subject.\nWhen you log a session with a confidence rating (1–5), StudySprint will highlight your lowest-confidence subject here automatically.${contextLine}`;
      }
      const label = CONFIDENCE_LABELS[weakest.minConfidence];
      if (language === 'Marathi') {
        return `सर्वाधिक लक्ष आवश्यक असलेला विषय: ${weakest.subject}\n• सर्वात कमी आत्मविश्वास: ${weakest.minConfidence}/5 (${label})\n• सरासरी आत्मविश्वास: ${weakest.avgConfidence}/5\n• शेवटची तारीख: ${weakest.lastDate}\nसल्ला: या विषयाचा १ छोटा सराव संच व ३० मिनिटांची पुनरावृत्ती आजच करा.`;
      }
      if (language === 'Hindi') {
        return `सबसे अधिक ध्यान की ज़रूरत वाला विषय: ${weakest.subject}\n• सबसे कम आत्मविश्वास: ${weakest.minConfidence}/5 (${label})\n• औसत आत्मविश्वास: ${weakest.avgConfidence}/5\n• पिछली तारीख: ${weakest.lastDate}\nसुझाव: इस विषय का 30 मिनट रिवीज़न और एक छोटा प्रैक्टिस सेट आज ही हल करें।`;
      }
      return `Your weakest subject right now is ${weakest.subject}.\n• Lowest confidence: ${weakest.minConfidence}/5 (${label})\n• Average confidence: ${weakest.avgConfidence}/5\n• Last studied: ${weakest.lastDate}\nTip: Schedule a focused 30-minute revision plus 5 practice MCQs for ${weakest.subject}.`;
    }

    case 'most-studied': {
      if (metrics.subjectChartData.length === 0) {
        if (language === 'Marathi') {
          return `गेल्या ७ दिवसांत कोणत्याही विषयाची नोंद नाही.\nतुमचे पहिले अभ्यास सत्र नोंदवा म्हणजे विषयानुसार तुलना दिसेल.`;
        }
        if (language === 'Hindi') {
          return `पिछले 7 दिनों में किसी भी विषय का सत्र दर्ज नहीं है।\nअपना पहला अध्ययन सत्र दर्ज करें ताकि विषयवार तुलना दिख सके।`;
        }
        return `No subjects have been logged in the last 7 days yet.\nLog your first session on the Dashboard to see your weekly subject breakdown.`;
      }
      const lines = metrics.subjectChartData
        .slice(0, 4)
        .map(
          (item, i) =>
            `${i + 1}. ${item.subject}: ${formatDuration(item.minutes)} (${item.sessions} ${item.sessions === 1 ? 'session' : 'sessions'})`
        )
        .join('\n');
      if (language === 'Marathi') {
        return `या आठवड्यात सर्वाधिक अभ्यासलेला विषय: ${topSubject?.subject} (${formatDuration(topSubject?.minutes ?? 0)})\n\nआठवड्याचे विभाजन:\n${lines}`;
      }
      if (language === 'Hindi') {
        return `इस सप्ताह सबसे अधिक पढ़ा गया विषय: ${topSubject?.subject} (${formatDuration(topSubject?.minutes ?? 0)})\n\nसाप्ताहिक विभाजन:\n${lines}`;
      }
      return `Most studied subject this week: ${topSubject?.subject} (${formatDuration(topSubject?.minutes ?? 0)})\n\nWeekly breakdown:\n${lines}`;
    }

    case 'next-3-days': {
      const targetMinutes =
        goalSet && metrics.remainingHours > 0
          ? Math.max(30, Math.ceil((metrics.remainingHours * 60) / 3))
          : 45;
      const focus1 = weakest ? weakest.subject : subjectContext || 'Mathematics / Science';
      const focus2 = inactive && inactive.subject !== focus1 ? inactive.subject : 'Languages (English / Marathi / Hindi)';
      const focus3 = topSubject ? `Mock test & revision (${topSubject.subject})` : 'Timed SSC MCQ practice test';
      if (language === 'Marathi') {
        return `तुमच्या प्रगतीनुसार पुढील ३ दिवसांचा आराखडा (दररोज ~${formatDuration(targetMinutes)}):\n• दिवस १: ${focus1} — संकल्पना पुनरावृत्ती आणि ५–१० प्रश्न.\n• दिवस २: ${focus2} — महत्त्वाची उत्तरे व लेखन सराव.\n• दिवस ३: ${focus3} आणि चुकीच्या प्रश्नांचे विश्लेषण.`;
      }
      if (language === 'Hindi') {
        return `आपकी प्रगति के अनुसार अगले 3 दिनों की योजना (रोज़ ~${formatDuration(targetMinutes)}):\n• दिन 1: ${focus1} — कॉन्सेप्ट रिवीज़न और 5–10 प्रश्न।\n• दिन 2: ${focus2} — महत्वपूर्ण उत्तर और लेखन अभ्यास।\n• दिन 3: ${focus3} और गलत उत्तरों की समीक्षा।`;
      }
      return `Recommended 3-day plan (~${formatDuration(targetMinutes)}/day based on your progress):\n• Day 1: ${focus1} — core concept revision + 5–10 practice questions.\n• Day 2: ${focus2} — key answers & short-note review.\n• Day 3: ${focus3} — check mistakes and log your updated confidence.`;
    }

    case 'quiz-xp-streak': {
      if (language === 'Marathi') {
        return `तुमची सध्याची कामगिरी:\n• क्विझ पूर्ण: ${stats.quizzesCompleted} · परीक्षा: ${stats.examsAttempted}\n• एकूण प्रश्न: ${stats.totalQuestionsAnswered} (बरोबर: ${stats.totalCorrectAnswers}, चूक: ${stats.totalIncorrectAnswers})\n• अचूकता: ${stats.accuracyPct}% · सरासरी गुण: ${stats.averageMarksPct}%\n• XP आणि लेव्हल: ${stats.totalXp} XP · Level ${stats.level.level} — ${stats.level.name}\n• स्ट्रीक: ${stats.streakDays} दिवस · बॅजेस: ${stats.achievements}`;
      }
      if (language === 'Hindi') {
        return `आपका वर्तमान प्रदर्शन:\n• क्विज़ पूर्ण: ${stats.quizzesCompleted} · परीक्षाएँ: ${stats.examsAttempted}\n• कुल प्रश्न: ${stats.totalQuestionsAnswered} (सही: ${stats.totalCorrectAnswers}, गलत: ${stats.totalIncorrectAnswers})\n• सटीकता: ${stats.accuracyPct}% · औसत अंक: ${stats.averageMarksPct}%\n• XP और लेवल: ${stats.totalXp} XP · Level ${stats.level.level} — ${stats.level.name}\n• स्ट्रीक: ${stats.streakDays} दिन · बैज: ${stats.achievements}`;
      }
      return `Your real quiz, XP & streak stats:\n• Quizzes completed: ${stats.quizzesCompleted} · Exams attempted: ${stats.examsAttempted}\n• Questions answered: ${stats.totalQuestionsAnswered} (${stats.totalCorrectAnswers} correct · ${stats.totalIncorrectAnswers} incorrect)\n• Accuracy: ${stats.accuracyPct}% · Average score: ${stats.averageMarksPct}%\n• XP & Level: ${stats.totalXp} XP · Level ${stats.level.level} — ${stats.level.name}\n• Study streak: ${stats.streakDays} ${stats.streakDays === 1 ? 'day' : 'days'} · Badges unlocked: ${stats.achievements}`;
    }

    case 'chapters-progress': {
      const remaining = Math.max(0, totalChapters - stats.completedChapters);
      if (language === 'Marathi') {
        return `SSC अभ्यासक्रम प्रगती:\n• पूर्ण झालेली प्रकरणे: ${stats.completedChapters} / ${totalChapters} (${stats.learningProgressPct}%)\n• बाकी प्रकरणे: ${remaining}\n${stats.completedChapters === 0 ? 'SSC Subjects टॅबमध्ये जाऊन पूर्ण झालेल्या प्रकरणांवर टिक मार्क करा.' : 'छान सुरू आहे! प्रत्येक आठवड्यात २–३ नवीन प्रकरणे पूर्ण करण्याचे लक्ष्य ठेवा.'}`;
      }
      if (language === 'Hindi') {
        return `SSC पाठ्यक्रम प्रगति:\n• पूरे किए गए अध्याय: ${stats.completedChapters} / ${totalChapters} (${stats.learningProgressPct}%)\n• शेष अध्याय: ${remaining}\n${stats.completedChapters === 0 ? 'SSC Subjects टैब में जाकर पूरे किए गए अध्यायों पर टिक करें।' : 'अच्छा चल रहा है! हर सप्ताह 2–3 नए अध्याय पूरा करने का लक्ष्य रखें।'}`;
      }
      return `SSC syllabus progress:\n• Completed chapters: ${stats.completedChapters} / ${totalChapters} (${stats.learningProgressPct}%)\n• Remaining: ${remaining}\n${stats.completedChapters === 0 ? 'Open the SSC Subjects tab to check off chapters as you finish them and earn XP.' : 'Nice progress! Aim to finish 2–3 more chapters this week to keep momentum.'}`;
    }

    case 'revision-tip': {
      if (inactive) {
        if (language === 'Marathi') {
          return `स्मार्ट पुनरावृत्ती टीप: तुम्ही ${inactive.subject} चा अभ्यास गेल्या ${inactive.daysAgo} दिवसांपासून केलेला नाही.\nलवकर विसर पडू नये म्हणून आज २५ मिनिटे त्याची झटपट उजळणी करा आणि नंतर मुख्य मुद्दे स्वतःच्या शब्दांत लिहून पहा.`;
        }
        if (language === 'Hindi') {
          return `स्मार्ट रिवीज़न टिप: आपने ${inactive.subject} पिछले ${inactive.daysAgo} दिनों से नहीं पढ़ा है।\nयाददाश्त बनाए रखने के लिए आज 25 मिनट इसका त्वरित रिवीज़न करें और मुख्य बिंदु अपने शब्दों में लिखें।`;
        }
        return `Smart revision tip: You haven't studied ${inactive.subject} for ${inactive.daysAgo} days.\nDo a quick 25-minute active recall session on ${inactive.subject} today — read the key points once, close the book, and write what you remember.`;
      }
      if (weakest && weakest.minConfidence <= 2) {
        if (language === 'Marathi') {
          return `स्मार्ट पुनरावृत्ती टीप: ${weakest.subject} मध्ये आत्मविश्वास ${weakest.minConfidence}/5 आहे.\nमोठ्या प्रकरणाचे लहान भागांत विभाजन करा (उदा. २० मिनिटे वाचन + १० मिनिटे सराव प्रश्न) आणि प्रत्येक सत्रात १ शंका सोडवा.`;
        }
        if (language === 'Hindi') {
          return `स्मार्ट रिवीज़न टिप: ${weakest.subject} में आत्मविश्वास ${weakest.minConfidence}/5 है।\nबड़े अध्याय को छोटे हिस्सों में बाँटें (20 मिनट पढ़ना + 10 मिनट प्रश्न अभ्यास) ताकि आत्मविश्वास धीरे-धीरे बढ़े।`;
        }
        return `Smart revision tip: Your confidence in ${weakest.subject} is ${weakest.minConfidence}/5.\nSplit each topic into 20 minutes of reading + 10 minutes of practice questions, then re-log your session when it feels clearer.`;
      }
      if (sessions.length === 0) {
        if (language === 'Marathi') {
          return `स्मार्ट टीप: एका दिवसात सर्व विषय करण्याऐवजी २५–३० मिनिटांच्या एका फोकस्ड सत्राने सुरुवात करा आणि अभ्यास केल्यानंतर लगेच डॅशबोर्डवर नोंद करा.`;
        }
        if (language === 'Hindi') {
          return `स्मार्ट टिप: एक साथ सब कुछ पढ़ने के बजाय 25–30 मिनट के एक केंद्रित सत्र से शुरुआत करें और तुरंत डैशबोर्ड पर दर्ज करें।`;
        }
        return `Smart tip: Start with a single 25–30 minute focused block instead of overloading day one. Log your confidence right after so StudySprint can guide your next revision automatically.`;
      }
      if (language === 'Marathi') {
        return `स्मार्ट टीप: या आठवड्यात तुम्ही ${metrics.last7DaysSessionCount} सत्रांत ${minsText} अभ्यास केला आहे — छान सातत्य!\nपुढील पाऊल म्हणून एक टायमरसह Practice Test सोडवा आणि कमी गुण असलेल्या प्रश्नांची पुनरावृत्ती करा.`;
      }
      if (language === 'Hindi') {
        return `स्मार्ट टिप: इस सप्ताह आपने ${metrics.last7DaysSessionCount} सत्रों में ${minsText} पढ़ाई की है — बढ़िया निरंतरता!\nअगले कदम के रूप में एक टाइमर वाला Practice Test हल करें और गलत उत्तरों की समीक्षा करें।`;
      }
      return `Smart tip: You've logged ${minsText} across ${metrics.last7DaysSessionCount} ${metrics.last7DaysSessionCount === 1 ? 'session' : 'sessions'} this week — great consistency!\nNext step: take one timed Practice Test and review every wrong answer to boost accuracy.`;
    }
  }
}
