import React, { useEffect, useState } from 'react';
import { Clock, Search } from 'lucide-react';
import { api, type WorkspacePayload } from '../../lib/api.ts';
import type { AssessmentQuestion, AssessmentRecord } from '../../../shared/types.ts';
import { useToast } from '../Providers.tsx';

const CATEGORIES = [
  'Programming',
  'Data Structures and Algorithms',
  'Database Management',
  'Web Development',
  'Aptitude',
  'Technical Knowledge',
];

type SafeQuestion = Omit<AssessmentQuestion, 'correctIndex' | 'explanation'>;

export function AssessmentsView({
  data,
  onRefresh,
}: {
  data: WorkspacePayload;
  onRefresh: () => Promise<void>;
}) {
  const { notify } = useToast();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [questions, setQuestions] = useState<SafeQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsed, setElapsed] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [report, setReport] = useState<AssessmentRecord | null>(null);

  // Binary search filter over assessment history
  const [minScoreFilter, setMinScoreFilter] = useState<string>('');
  const [history, setHistory] = useState<AssessmentRecord[]>(data.assessments);

  useEffect(() => {
    setHistory(data.assessments);
  }, [data.assessments]);

  useEffect(() => {
    if (!activeCategory) return;
    const timer = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [activeCategory]);

  const startAssessment = async (category: string) => {
    try {
      const res = await api.getQuestions(category);
      if (res.questions.length === 0) {
        notify('No questions available for this category yet.', 'error');
        return;
      }
      setQuestions(res.questions);
      setAnswers({});
      setElapsed(0);
      setReport(null);
      setActiveCategory(category);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleSubmit = async () => {
    if (!activeCategory) return;
    const answered = questions
      .filter((q) => answers[q.id] !== undefined)
      .map((q) => ({ questionId: q.id, selectedIndex: answers[q.id] }));
    if (answered.length < questions.length) {
      notify('Please answer every question before submitting.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitAssessment({
        category: activeCategory,
        title: `${activeCategory} Benchmark`,
        durationSeconds: Math.max(10, elapsed),
        answers: answered,
      });
      setReport(res.assessment);
      setActiveCategory(null);
      await onRefresh();
      notify(`Assessment scored: ${res.assessment.score}% — skills updated.`);
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const runBinarySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(minScoreFilter);
    if (!minScoreFilter.trim() || !Number.isFinite(num)) {
      setHistory(data.assessments);
      return;
    }
    try {
      const res = await api.searchAssessments(num);
      setHistory(res.results);
      notify(`Found ${res.results.length} records ≥ ${res.minScore}% via Binary Search.`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const formatTime = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  if (activeCategory) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">Active Assessment</p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
              {activeCategory}
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 font-mono text-sm tabular-nums text-[#1D1D1F] dark:text-white">
            <Clock className="h-4 w-4 text-[#0071E3]" />
            <span>{formatTime(elapsed)}</span>
          </div>
        </div>

        <div className="space-y-5">
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6"
            >
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-2">
                Question {idx + 1} of {questions.length} · {q.difficulty}
              </p>
              <p className="text-base font-medium text-[#1D1D1F] dark:text-white mb-4">
                {q.prompt}
              </p>
              <div className="space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[q.id] === optIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`w-full text-left rounded-xl border px-4 py-3 text-sm transition-colors ${
                        selected
                          ? 'border-[#0071E3] bg-[#0071E3]/[0.06] text-[#1D1D1F] dark:text-white font-medium'
                          : 'border-black/[0.08] dark:border-white/[0.1] hover:bg-black/[0.02] dark:hover:bg-white/[0.03] text-[#1D1D1F] dark:text-[#E5E5EA]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className="rounded-full border border-black/[0.12] dark:border-white/[0.14] px-5 py-2 text-sm text-[#1D1D1F] dark:text-white hover:bg-black/[0.03] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="rounded-full bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-60 px-6 py-2.5 text-sm font-medium text-white transition-colors"
          >
            {submitting ? 'Scoring…' : 'Submit Assessment'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
          Assessments
        </h1>
        <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
          Take timed benchmarks to verify your proficiency and unlock instant strengths and weakness reports.
        </p>
      </div>

      {/* Latest Analysis Report */}
      {report && (
        <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-[#0071E3]/30 p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
            <div>
              <p className="text-xs font-medium text-[#0071E3]">Latest Analysis Report</p>
              <h2 className="font-display text-xl font-bold text-[#1D1D1F] dark:text-white mt-0.5">
                {report.title}
              </h2>
            </div>
            <div className="text-right tabular-nums">
              <p className="font-display text-3xl font-bold text-[#0071E3]">{report.score}%</p>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                {report.correctCount}/{report.totalQuestions} correct · {formatTime(report.durationSeconds)}
              </p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <p className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-1.5">Strengths</p>
              <p className="text-[#1D1D1F] dark:text-[#E5E5EA]">
                {report.strengths.length ? report.strengths.join(', ') : 'Focus on core fundamentals next.'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-1.5">Weaknesses</p>
              <p className="text-[#1D1D1F] dark:text-[#E5E5EA]">
                {report.weaknesses.length ? report.weaknesses.join(', ') : 'None detected in this set.'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-1.5">Recommended Next Steps</p>
              <p className="text-[#1D1D1F] dark:text-[#E5E5EA]">{report.nextSteps[0]}</p>
            </div>
          </div>
        </div>
      )}

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {CATEGORIES.map((category) => (
          <div
            key={category}
            className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-5 flex flex-col justify-between"
          >
            <div>
              <h3 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white">
                {category}
              </h3>
              <p className="mt-1.5 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                Timed evaluation · Skill-wise breakdown · Automatic readiness update
              </p>
            </div>
            <button
              type="button"
              onClick={() => startAssessment(category)}
              className="mt-5 self-start rounded-full bg-[#1D1D1F] dark:bg-white text-white dark:text-[#111113] px-4 py-1.5 text-xs font-medium hover:opacity-90 transition-opacity"
            >
              Start Benchmark
            </button>
          </div>
        ))}
      </div>

      {/* History with Binary Search Filter */}
      <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white">
              Assessment History
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
              Filter by minimum score using Binary Search over sorted records
            </p>
          </div>
          <form onSubmit={runBinarySearch} className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#6E6E73] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min={0}
                max={100}
                value={minScoreFilter}
                onChange={(e) => setMinScoreFilter(e.target.value)}
                placeholder="Min score %"
                className="w-36 rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] pl-8 pr-3 py-1.5 text-xs tabular-nums text-[#1D1D1F] dark:text-white focus:outline-none focus:border-[#0071E3]"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#0071E3] text-white px-3.5 py-1.5 text-xs font-medium hover:bg-[#0077ED] transition-colors whitespace-nowrap"
            >
              Search
            </button>
          </form>
        </div>

        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          {history.length === 0 ? (
            <p className="py-8 text-sm text-[#6E6E73] text-center">No assessments match that threshold.</p>
          ) : (
            history.map((a) => (
              <div key={a.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-[#1D1D1F] dark:text-white">{a.title}</p>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums">
                    {a.category} · {new Date(a.completedAt).toLocaleDateString()} · {formatTime(a.durationSeconds)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-base font-bold tabular-nums text-[#0071E3]">
                    {a.score}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setReport(a)}
                    className="text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
                  >
                    Report
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
