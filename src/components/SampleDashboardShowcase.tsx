import { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  Target,
  TrendingUp,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SAMPLE_GAMIFICATION_DATA } from '../data/sampleGamificationData';
import { SAMPLE_STUDENT_DETAILS } from '../data/sampleStudentData';
import type { SscSubjectId } from '../types/ssc';
import type { ThemeMode } from '../utils/storage';
import { AnimatedProgressBar } from './MotionPrimitives';

interface SampleDashboardShowcaseProps {
  theme: ThemeMode;
}

const SUBJECT_COLORS = [
  '#2563EB',
  '#7C3AED',
  '#0EA5E9',
  '#059669',
  '#D97706',
  '#4F46E5',
  '#0284C7',
  '#EC4899',
  '#6D28D9',
];

export function SampleDashboardShowcase({ theme }: SampleDashboardShowcaseProps) {
  const isDark = theme === 'dark';
  const data = SAMPLE_STUDENT_DETAILS;
  const overall = data.overallPerformance;

  const [subjectFilter, setSubjectFilter] = useState<'all' | SscSubjectId>('all');
  const [expandedQuizIds, setExpandedQuizIds] = useState<Record<string, boolean>>({
    'sample-quiz-1': true,
  });

  const toggleQuizExpand = (id: string) => {
    setExpandedQuizIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const tooltipStyle = {
    backgroundColor: isDark ? '#060D1E' : '#FFFFFF',
    border: `1px solid ${isDark ? '#1E325C' : '#CBD5E1'}`,
    borderRadius: '12px',
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
  };

  const subjectChartData = useMemo(
    () =>
      data.subjectPerformance.map((s) => ({
        name: s.shortName,
        fullName: s.subjectName,
        marksObtained: s.marksObtained,
        totalMarks: s.totalMarks,
        progressPct: s.learningProgressPct,
        avgQuizScore: s.averageQuizScore,
      })),
    [data.subjectPerformance]
  );

  const filteredQuizzes = useMemo(
    () =>
      subjectFilter === 'all'
        ? data.detailedQuizResults
        : data.detailedQuizResults.filter((q) => q.subjectId === subjectFilter),
    [data.detailedQuizResults, subjectFilter]
  );

  return (
    <div
      id="sample-dashboard-section"
      aria-label="SAMPLE DATA — Complete Sample Student Details"
      className="space-y-6 scroll-mt-20 border-t border-slate-200/80 pt-6 dark:border-[#1E325C]/80"
    >
      {/* Clear SAMPLE DATA Notice Banner (Zero Student Name or Profile Photo) */}
      <div className="glass-surface rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
              <span>SAMPLE DATA</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold normal-case text-slate-600 dark:text-slate-300">
                Demonstration Benchmark Only
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold normal-case text-slate-500 dark:text-slate-400">
                Maharashtra SSC Class 10
              </span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Sample Student Details — Complete SSC Performance Preview
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
              This section displays complete sample dashboard statistics, all nine Maharashtra SSC subject scores, five study activity charts, and ten detailed quiz records for demonstration. Your personal student dashboard above remains completely separate and starts at zero.
            </p>
          </div>
          <div className="rounded-xl border border-amber-300/80 bg-amber-50/90 px-3.5 py-2 text-xs font-bold text-amber-900 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-200">
            SAMPLE DATA · Separate from Live Record
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-sky-200/90 bg-sky-50/80 px-4 py-3 text-xs text-sky-950 dark:border-sky-500/30 dark:bg-sky-950/35 dark:text-sky-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7] dark:text-sky-300" aria-hidden="true" />
          <div>
            <span className="font-bold">SAMPLE DATA Notice: </span>
            Demonstration statistics shown below do not alter your real study time, chapters, XP, or quizzes saved in this browser.
          </div>
        </div>
      </div>

      {/* Average Performance & Exam Performance Summary Strip */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="glass-surface space-y-3 rounded-3xl p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                SAMPLE DATA · Average Performance
              </div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <TrendingUp className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Quiz &amp; Exam Average Performance (84%)</span>
              </h3>
            </div>
            <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-sky-300">
              Avg: 84%
            </span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.studyActivity.monthlyStudyActivity}
                margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
              >
                <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 100]} tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${Number(v)}%`, 'Average Score']} />
                <Area type="monotone" dataKey="avgScorePct" stroke="#0EA5E9" strokeWidth={2.5} fill="#0EA5E9" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-surface space-y-3 rounded-3xl p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                SAMPLE DATA · Exam Performance
              </div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <Award className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <span>Timed Mock Exams (15 Attempted)</span>
              </h3>
            </div>
            <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-300">
              15/20 Milestone
            </span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={SAMPLE_GAMIFICATION_DATA.recentExams}
                margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
              >
                <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v: unknown, _n, item) => [
                    `${Number(v)}% (${item?.payload?.marksObtained}/${item?.payload?.totalMarks})`,
                    item?.payload?.title || 'Exam',
                  ]}
                />
                <Bar dataKey="percentage" fill="#F59E0B" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 2. Subject-wise Sample Details (All 9 Maharashtra SSC Subjects) */}
      <div className="glass-surface space-y-5 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
              SAMPLE DATA · 9 SSC Subjects
            </div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <BarChart3 className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
              <span>Subject-wise Sample Details</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sample marks out of 100, completed chapters, quiz scores, and learning progress across all nine Class 10 SSC subjects.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
            Chapters: {overall.completedChapters}/{overall.totalChapters} ({overall.learningProgressPct}%)
          </span>
        </div>

        {/* Clean Subject-wise Comparison Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/80 dark:border-[#1B2B4B] dark:bg-[#050A17]">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-[#172544] dark:text-slate-400">
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3 text-right">Sample Marks</th>
                <th className="px-4 py-3 text-right">Total Marks</th>
                <th className="px-4 py-3 text-right">Completed Chapters</th>
                <th className="px-4 py-3 text-right">Quiz Score Avg</th>
                <th className="px-4 py-3">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-[#172544]">
              {data.subjectPerformance.map((subj) => (
                <tr
                  key={subj.subjectId}
                  className="hover:bg-slate-50/70 dark:hover:bg-[#0A1328]/70"
                >
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                    {subj.subjectName}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-[#1E3A8A] dark:text-sky-300">
                    {subj.marksObtained}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-500 dark:text-slate-400">
                    {subj.totalMarks}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-700 dark:text-slate-200">
                    {subj.chaptersCompleted}/{subj.totalChapters}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    {subj.averageQuizScore}% ({subj.quizAttempts} quizzes)
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-28">
                        <AnimatedProgressBar
                          percentage={subj.learningProgressPct}
                          trackClassName="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0A1328]"
                          ariaLabel={`${subj.subjectName} progress`}
                        />
                      </div>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {subj.learningProgressPct}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 9 Subject Cards with Strong & Focus Topics */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.subjectPerformance.map((subj) => (
            <article
              key={subj.subjectId}
              className="flex flex-col justify-between gap-3.5 rounded-2xl border border-slate-200/85 bg-white/85 p-4 dark:border-[#1B2B4B] dark:bg-[#050A17]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {subj.subjectName}
                    </h4>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      <span>
                        Marks: {subj.marksObtained}/{subj.totalMarks}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Chapters: {subj.chaptersCompleted}/{subj.totalChapters}
                      </span>
                    </div>
                  </div>
                  <div className="font-mono text-lg font-extrabold text-[#1E3A8A] tabular-nums dark:text-sky-300">
                    {subj.learningProgressPct}%
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 text-xs tabular-nums dark:border-[#172544] dark:bg-[#0A1328]">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Quiz Attempts
                    </div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white">
                      {subj.quizAttempts}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Avg Quiz Score
                    </div>
                    <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {subj.averageQuizScore}%
                    </div>
                  </div>
                </div>

                <AnimatedProgressBar
                  percentage={subj.learningProgressPct}
                  completed={subj.learningProgressPct >= 90}
                  trackClassName="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0A1328]"
                  ariaLabel={`${subj.subjectName} learning progress`}
                />
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs dark:border-[#172544]">
                <div>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                    Strong:{' '}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {subj.strongTopics.join(' · ')}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-amber-700 dark:text-amber-300">
                    Focus:{' '}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {subj.weakTopics.join(' · ')}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* 3. All 5 Study Activity Charts (Populated with Real Sample Data) */}
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Chart 1: Weekly Study Time Chart */}
          <div className="glass-surface space-y-3 rounded-3xl p-5 sm:p-6 lg:col-span-6">
            <div>
              <div className="text-[10px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                SAMPLE DATA · Chart 1 of 5
              </div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <Clock className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Weekly Study Time Chart (Hours)</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily study hours across Saturday to Friday (128 hrs 45 mins total across 45 sessions)
              </p>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.studyActivity.weeklyStudyActivity}
                  margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke={isDark ? '#172544' : '#E2E8F0'}
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: unknown, _name, item) => {
                      const row = item?.payload as { quizzes?: number; xp?: number };
                      return [
                        `${Number(value)} hrs · ${row?.quizzes || 0} quizzes · +${row?.xp || 0} XP`,
                        'Study Time',
                      ];
                    }}
                  />
                  <Bar dataKey="hours" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Monthly Progress Chart */}
          <div className="glass-surface space-y-3 rounded-3xl p-5 sm:p-6 lg:col-span-6">
            <div>
              <div className="text-[10px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                SAMPLE DATA · Chart 2 of 5
              </div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <TrendingUp className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
                <span>Monthly Progress Chart (70% &amp; 128.75h)</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Syllabus completion (%) and monthly study hours across 4 months
              </p>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data.studyActivity.monthlyStudyActivity}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke={isDark ? '#172544' : '#E2E8F0'}
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: unknown, name: unknown, item) => {
                      const row = item?.payload as {
                        hours?: number;
                        quizzesCompleted?: number;
                        avgScorePct?: number;
                      };
                      if (name === 'progressPct') {
                        return [
                          `${Number(value)}% Syllabus (${row?.hours || 0} hrs · Avg ${row?.avgScorePct || 0}%)`,
                          'Monthly Progress',
                        ];
                      }
                      return [`${Number(value)} hrs`, 'Monthly Study Hours'];
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="progressPct"
                    name="progressPct"
                    stroke="#7C3AED"
                    strokeWidth={2.5}
                    fill="#7C3AED"
                    fillOpacity={0.18}
                  />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    name="hours"
                    stroke="#0EA5E9"
                    strokeWidth={2}
                    fill="#0EA5E9"
                    fillOpacity={0.12}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Chart 3: Subject Performance Chart */}
        <div className="glass-surface space-y-3 rounded-3xl p-5 sm:p-6">
          <div>
            <div className="text-[10px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
              SAMPLE DATA · Chart 3 of 5
            </div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <BarChart3 className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>Subject Performance Chart (Sample Marks / 100)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Comparison of sample marks across all nine Maharashtra SSC subjects (83% overall score)
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subjectChartData}
                margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
              >
                <CartesianGrid
                  stroke={isDark ? '#172544' : '#E2E8F0'}
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, _name, item) => {
                    const row = item?.payload as {
                      fullName?: string;
                      progressPct?: number;
                      avgQuizScore?: number;
                    };
                    return [
                      `${Number(value)}/100 · Progress ${row?.progressPct}% · Quiz Avg ${row?.avgQuizScore}%`,
                      row?.fullName || 'Marks',
                    ];
                  }}
                />
                <Bar dataKey="marksObtained" radius={[8, 8, 0, 0]} maxBarSize={44}>
                  {subjectChartData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={SUBJECT_COLORS[idx % SUBJECT_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Chart 4: Quiz Accuracy Chart */}
          <div className="glass-surface space-y-3 rounded-3xl p-5 sm:p-6 lg:col-span-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                  SAMPLE DATA · Chart 4 of 5
                </div>
                <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                  <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Quiz Accuracy Chart (785 Correct · 165 Incorrect)</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Subject-wise quiz accuracy (%) across 42 completed quizzes
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                82.63% Accuracy
              </span>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.studyActivity.quizAccuracyTrend}
                  margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke={isDark ? '#172544' : '#E2E8F0'}
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: unknown, _name, item) => {
                      const row = item?.payload as { correct?: number; incorrect?: number };
                      return [
                        `${Number(value)}% (${row?.correct || 0} correct · ${row?.incorrect || 0} incorrect)`,
                        'Quiz Accuracy',
                      ];
                    }}
                  />
                  <Bar dataKey="accuracyPct" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 5: Chapter Completion Chart */}
          <div className="glass-surface space-y-3 rounded-3xl p-5 sm:p-6 lg:col-span-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                  SAMPLE DATA · Chart 5 of 5
                </div>
                <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                  <BookCheck className="h-4 w-4 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
                  <span>Chapter Completion Chart (42 / 60 Chapters)</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Completed vs remaining chapters across all 9 SSC subjects
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums dark:text-sky-300">
                70% Complete
              </span>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.studyActivity.chapterCompletionBySubject}
                  margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke={isDark ? '#172544' : '#E2E8F0'}
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="subject"
                    tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="completed"
                    name="Completed Chapters"
                    stackId="chapters"
                    fill="#2563EB"
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="remaining"
                    name="Remaining Chapters"
                    stackId="chapters"
                    fill={isDark ? '#1E325C' : '#CBD5E1'}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Detailed Sample Quiz History (10 Sample Quiz Records + Expandable Answers) */}
      <div className="glass-surface space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
              SAMPLE DATA · {data.detailedQuizResults.length} Detailed Quiz Records
            </div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Award className="h-5 w-5 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
              <span>Detailed Sample Quiz History</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ten sample completed quizzes showing quiz name, subject, chapter, questions, correct/incorrect answers, marks, percentage, time taken, date, XP earned, and sample explanations.
            </p>
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as 'all' | SscSubjectId)}
            aria-label="Filter sample quiz history by subject"
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
          >
            <option value="all">All Sample Quizzes ({data.detailedQuizResults.length})</option>
            {data.subjectPerformance.map((s) => (
              <option key={s.subjectId} value={s.subjectId}>
                {s.subjectName}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          {filteredQuizzes.map((quiz) => {
            const isExpanded = Boolean(expandedQuizIds[quiz.id]);
            return (
              <div
                key={quiz.id}
                className="rounded-2xl border border-slate-200/85 bg-white/85 p-4 dark:border-[#1B2B4B] dark:bg-[#050A17]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#6D28D9] dark:text-violet-300">
                      <span>{quiz.subjectName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-600 dark:text-slate-300">{quiz.chapterName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        {quiz.dateLabel}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
                      {quiz.title}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleQuizExpand(quiz.id)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#1E3A8A] hover:border-sky-300 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-sky-300"
                  >
                    <span>{isExpanded ? 'Hide Sample Q&A' : 'Review Sample Q&A'}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Quiz Metrics Summary Row */}
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7 tabular-nums">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2 dark:border-[#172544] dark:bg-[#0A1328]">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Total Qs</div>
                    <div className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {quiz.totalQuestions}
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-2 dark:border-emerald-500/30 dark:bg-emerald-950/25">
                    <div className="text-[10px] text-emerald-700 dark:text-emerald-300">Correct</div>
                    <div className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300">
                      {quiz.correctAnswers}
                    </div>
                  </div>
                  <div className="rounded-xl border border-rose-200/70 bg-rose-50/60 p-2 dark:border-rose-500/30 dark:bg-rose-950/25">
                    <div className="text-[10px] text-rose-700 dark:text-rose-300">Incorrect</div>
                    <div className="font-mono text-sm font-bold text-rose-700 dark:text-rose-300">
                      {quiz.incorrectAnswers}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2 dark:border-[#172544] dark:bg-[#0A1328]">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Marks</div>
                    <div className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {quiz.marksObtained}/{quiz.totalMarks}
                    </div>
                  </div>
                  <div className="rounded-xl border border-sky-200/80 bg-sky-50/70 p-2 dark:border-sky-500/30 dark:bg-sky-950/30">
                    <div className="text-[10px] text-[#0284C7] dark:text-sky-300">Percentage</div>
                    <div className="font-mono text-sm font-bold text-[#1E3A8A] dark:text-sky-300">
                      {quiz.percentage}%
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2 dark:border-[#172544] dark:bg-[#0A1328]">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Time Taken</div>
                    <div className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {quiz.timeTakenLabel}
                    </div>
                  </div>
                  <div className="rounded-xl border border-violet-200/80 bg-violet-50/70 p-2 dark:border-violet-500/30 dark:bg-violet-950/30">
                    <div className="flex items-center gap-0.5 text-[10px] text-[#6D28D9] dark:text-violet-300">
                      <Zap className="h-3 w-3" aria-hidden="true" />
                      <span>XP Earned</span>
                    </div>
                    <div className="font-mono text-sm font-bold text-[#6D28D9] dark:text-violet-300">
                      +{quiz.xpEarned}
                    </div>
                  </div>
                </div>

                {isExpanded && quiz.questions.length > 0 && (
                  <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3 dark:border-[#172544]">
                    {quiz.questions.map((q) => {
                      const isRight = q.userAnswerIndex === q.correctAnswerIndex;
                      return (
                        <div
                          key={q.number}
                          className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-[#172544] dark:bg-[#0A1328]"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="font-bold text-slate-900 dark:text-white">
                              Q{q.number}. {q.question}
                            </div>
                            {isRight ? (
                              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Correct</span>
                              </span>
                            ) : (
                              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Incorrect</span>
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-x-5 gap-y-1 text-slate-600 dark:text-slate-300">
                            <span>
                              <span className="font-semibold">Sample Response: </span>
                              {q.userAnswerIndex !== null
                                ? `(${String.fromCharCode(65 + q.userAnswerIndex)}) ${q.options[q.userAnswerIndex]}`
                                : 'Not answered'}
                            </span>
                            <span className="text-emerald-700 dark:text-emerald-300">
                              <span className="font-semibold">Correct Answer: </span>
                              ({String.fromCharCode(65 + q.correctAnswerIndex)}) {q.options[q.correctAnswerIndex]}
                            </span>
                          </div>
                          <p className="rounded-lg bg-white px-2.5 py-1.5 text-slate-700 dark:bg-[#050A17] dark:text-slate-300">
                            <span className="font-bold">Explanation: </span>
                            {q.explanation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
