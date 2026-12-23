import React from 'react';
import {
  Area,
  AreaChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { WorkspacePayload } from '../../lib/api.ts';
import { useTheme } from '../Providers.tsx';

export function AnalyticsView({ data }: { data: WorkspacePayload }) {
  const { darkMode } = useTheme();
  const { user, assessments } = data;

  const trendData = [...assessments]
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
    .map((a) => ({
      date: new Date(a.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      Score: a.score,
      Title: a.title,
    }));

  const radarData = [
    { pillar: 'Java', score: user.skills.java ?? 0 },
    { pillar: 'DSA', score: user.skills.dsa ?? 0 },
    { pillar: 'React', score: user.skills.react ?? 0 },
    { pillar: 'Node.js', score: user.skills.nodejs ?? 0 },
    { pillar: 'MongoDB', score: user.skills.mongodb ?? 0 },
    { pillar: 'Aptitude', score: user.skills.aptitude ?? 0 },
  ];

  const avgAssessment =
    assessments.length === 0
      ? 0
      : Math.round(assessments.reduce((acc, a) => acc + a.score, 0) / assessments.length);

  const totalMinutes = user.activityLog.reduce((acc, d) => acc + d.minutes, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
          Progress Analytics
        </h1>
        <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
          Track your benchmark trajectory and balance across core engineering pillars.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Career Readiness', value: `${user.readinessScore}%` },
          { label: 'Average Assessment', value: `${avgAssessment}%` },
          { label: 'Benchmarks Completed', value: String(assessments.length) },
          { label: '12-Week Study Time', value: `${Math.round(totalMinutes / 60)} hrs` },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-5"
          >
            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">{item.label}</p>
            <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#1D1D1F] dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
          <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white mb-1">
            Assessment Trajectory
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-5">
            Chronological benchmark performance
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0071E3" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0071E3" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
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
                <Area
                  type="monotone"
                  dataKey="Score"
                  stroke="#0071E3"
                  strokeWidth={2.2}
                  fill="url(#scoreFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
          <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white mb-1">
            Competency Balance
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-3">
            Shape of your engineering skill profile
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke={darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.09)'} />
                <PolarAngleAxis
                  dataKey="pillar"
                  tick={{ fill: '#6E6E73', fontSize: 11 }}
                />
                <Radar
                  dataKey="score"
                  stroke="#0071E3"
                  strokeWidth={2}
                  fill="#0071E3"
                  fillOpacity={0.18}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
