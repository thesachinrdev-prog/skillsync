import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { WorkspacePayload } from '../../lib/api.ts';
import { ReadinessRing } from '../Primitives.tsx';
import { useTheme } from '../Providers.tsx';

export function OverviewView({
  data,
  onNavigate,
}: {
  data: WorkspacePayload;
  onNavigate: (tab: string) => void;
}) {
  const { darkMode } = useTheme();
  const { user, jobMatches, skillGaps, assessments } = data;
  const firstName = user.name.split(' ')[0] || user.name;
  const delta = Math.round((user.readinessScore - user.previousReadinessScore) * 10) / 10;

  const coreSkills = [
    { key: 'java', label: 'Java' },
    { key: 'dsa', label: 'DSA' },
    { key: 'react', label: 'React' },
    { key: 'nodejs', label: 'Node.js' },
    { key: 'mongodb', label: 'MongoDB' },
    { key: 'aptitude', label: 'Aptitude' },
  ].map((s) => ({ ...s, value: user.skills[s.key] ?? 0 }));

  const gapChartData = skillGaps.slice(0, 6).map((g) => ({
    name: g.skillName,
    Current: g.currentScore,
    Required: g.requiredScore,
  }));

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  // Group 84-day activity log into 12 weeks × 7 days
  const activity = user.activityLog.slice(-84);

  return (
    <div className="space-y-8">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
            {greeting}, {firstName}.
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
            Let&apos;s move closer to your career goals.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('simulator')}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] px-4 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap"
        >
          <span>Open Career Simulator</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Top Row: Career Readiness + Core Skill Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6 flex flex-col items-center justify-center text-center">
          <ReadinessRing
            value={user.readinessScore}
            size={168}
            strokeWidth={11}
            label="Career Readiness"
            sublabel={`${delta >= 0 ? '+' : ''}${delta.toFixed(1)} pts vs previous`}
          />
          <p className="mt-4 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            Previous score: <span className="font-mono tabular-nums text-[#1D1D1F] dark:text-white">{user.previousReadinessScore}%</span>
          </p>
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white">
                Skill Overview
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                Current proficiency across core engineering competencies
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="text-xs font-medium text-[#0071E3] hover:underline whitespace-nowrap"
            >
              Edit skills
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            {coreSkills.map((s) => (
              <div key={s.key}>
                <div className="flex items-baseline justify-between text-sm mb-1.5">
                  <span className="font-medium text-[#1D1D1F] dark:text-[#E5E5EA]">{s.label}</span>
                  <span className="font-mono text-xs tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                    {s.value} / 100
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0071E3] transition-all duration-300"
                    style={{ width: `${s.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Middle Row: Skill Gap Summary Chart + Recommended Job Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white">
                Skill Gap Summary
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                Current proficiency vs required target benchmark
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gaps')}
              className="text-xs font-medium text-[#0071E3] hover:underline whitespace-nowrap"
            >
              View analysis
            </button>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gapChartData} barGap={4}>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6E6E73', fontSize: 11 }}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6E6E73', fontSize: 11 }}
                  width={30}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: darkMode ? '#1C1C1E' : '#FFFFFF',
                    borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Current" fill="#0071E3" radius={[5, 5, 0, 0]} />
                <Bar dataKey="Required" fill={darkMode ? '#3A3A3C' : '#D2D2D7'} radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white">
              Recommended Job Roles
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('matching')}
              className="text-xs font-medium text-[#0071E3] hover:underline whitespace-nowrap"
            >
              All roles
            </button>
          </div>
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {jobMatches.slice(0, 4).map((m) => (
              <button
                key={m.role.id}
                type="button"
                onClick={() => onNavigate('matching')}
                className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:opacity-80 transition-opacity"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#1D1D1F] dark:text-white truncate">
                    {m.role.title}
                  </p>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] truncate">
                    {m.missingSkills.length === 0
                      ? 'All core benchmarks met'
                      : `Top gap: ${m.missingSkills[0].skillName} (+${m.missingSkills[0].gap})`}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#0071E3] shrink-0">
                  {m.compatibility}%
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Heatmap + Personalized Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white">
                Weekly Learning Activity
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                Last 12 weeks of assessments and practice cadence
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
              {activity.filter((d) => d.minutes > 0).length} active days
            </span>
          </div>
          <div className="grid grid-cols-12 gap-1.5">
            {activity.map((day) => {
              const level =
                day.minutes === 0
                  ? 'bg-black/[0.05] dark:bg-white/[0.06]'
                  : day.minutes < 35
                  ? 'bg-[#0071E3]/25'
                  : day.minutes < 65
                  ? 'bg-[#0071E3]/55'
                  : day.minutes < 90
                  ? 'bg-[#0071E3]/80'
                  : 'bg-[#0071E3]';
              return (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.minutes} min · ${day.sessions} sessions`}
                  className={`aspect-square rounded-[4px] ${level} transition-transform hover:scale-110`}
                />
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-end gap-2 text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
            <span>Less</span>
            <span className="h-2.5 w-2.5 rounded-[2px] bg-black/[0.05] dark:bg-white/[0.06]" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#0071E3]/25" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#0071E3]/55" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#0071E3]" />
            <span>More</span>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
          <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white mb-1">
            Priority Recommendations
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-4">
            Ordered by max-heap skill gap priority
          </p>
          <div className="space-y-4">
            {skillGaps
              .filter((g) => g.gap > 0)
              .slice(0, 3)
              .map((g, i) => (
                <div key={g.skillKey} className="pb-3.5 last:pb-0 border-b last:border-b-0 border-black/[0.06] dark:border-white/[0.08]">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-[#1D1D1F] dark:text-white">
                      0{i + 1}. {g.skillName}
                    </span>
                    <span className="text-[#0071E3] font-medium tabular-nums">
                      {g.priorityLevel} · +{g.gap} pts
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                    {g.recommendation}
                  </p>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Recent Assessments */}
      <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white">
            Recent Assessments
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('assessments')}
            className="text-xs font-medium text-[#0071E3] hover:underline whitespace-nowrap"
          >
            Take assessment
          </button>
        </div>
        {assessments.length === 0 ? (
          <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] py-6 text-center">
            No assessments completed yet. Start your first benchmark to populate history.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/[0.06] dark:border-white/[0.08] text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                  <th className="py-2.5 font-medium">Assessment</th>
                  <th className="py-2.5 font-medium">Category</th>
                  <th className="py-2.5 font-medium">Date</th>
                  <th className="py-2.5 font-medium text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                {assessments.slice(0, 5).map((a) => (
                  <tr key={a.id} className="hover:bg-black/[0.015] dark:hover:bg-white/[0.02]">
                    <td className="py-3 font-medium text-[#1D1D1F] dark:text-white pr-4">{a.title}</td>
                    <td className="py-3 text-[#6E6E73] dark:text-[#A1A1A6] pr-4">{a.category}</td>
                    <td className="py-3 text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums pr-4">
                      {new Date(a.completedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 font-mono font-semibold text-right tabular-nums text-[#0071E3]">
                      {a.score}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
