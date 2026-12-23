import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api, type SimulationPayload, type WorkspacePayload } from '../../lib/api.ts';
import { AnimatedNumber, ReadinessRing } from '../Primitives.tsx';
import { useTheme, useToast } from '../Providers.tsx';

const SLIDER_KEYS = [
  { key: 'java', label: 'Java' },
  { key: 'dsa', label: 'DSA' },
  { key: 'react', label: 'React' },
  { key: 'nodejs', label: 'Node.js' },
  { key: 'mongodb', label: 'MongoDB' },
  { key: 'aptitude', label: 'Aptitude' },
];

export function SimulatorView({
  data,
  onRefresh,
}: {
  data: WorkspacePayload;
  onRefresh: () => Promise<void>;
}) {
  const { darkMode } = useTheme();
  const { notify } = useToast();
  const [simSkills, setSimSkills] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = { ...data.user.skills };
    return init;
  });
  const [result, setResult] = useState<SimulationPayload | null>(null);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    setSimSkills({ ...data.user.skills });
  }, [data.user.skills]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      api
        .simulate(simSkills)
        .then((res) => setResult(res))
        .catch(() => {});
    }, 120);
    return () => window.clearTimeout(timer);
  }, [simSkills]);

  const roleChartData = useMemo(() => {
    if (!result) {
      return data.jobMatches.map((m) => ({
        name: m.role.title.replace(' Developer', '').replace(' Engineer', ''),
        Current: m.compatibility,
        Projected: m.compatibility,
      }));
    }
    const currMap = new Map(result.currentMatches.map((m) => [m.role.id, m.compatibility]));
    return result.projectedMatches.map((m) => ({
      name: m.role.title.replace(' Developer', '').replace(' Engineer', ''),
      Current: currMap.get(m.role.id) ?? 0,
      Projected: m.compatibility,
    }));
  }, [result, data.jobMatches]);

  const handleReset = () => {
    setSimSkills({ ...data.user.skills });
  };

  const handleSaveAsCurrent = async () => {
    setApplying(true);
    try {
      await api.updateSkills(simSkills);
      await onRefresh();
      notify('Simulated skill profile saved as your updated baseline.');
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setApplying(false);
    }
  };

  const currentReadiness = data.user.readinessScore;
  const projectedReadiness = result?.projectedReadiness ?? currentReadiness;
  const delta = Math.round((projectedReadiness - currentReadiness) * 10) / 10;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
            What-If Career Simulator
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
            Slide any skill to preview how targeted growth shifts your career readiness and job compatibility.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-full border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-4 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white hover:bg-black/[0.03] transition-colors whitespace-nowrap"
          >
            Reset
          </button>
          <button
            type="button"
            disabled={applying}
            onClick={handleSaveAsCurrent}
            className="rounded-full bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-60 px-4 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap"
          >
            {applying ? 'Saving…' : 'Apply Scenario'}
          </button>
        </div>
      </div>

      {/* Top Comparison Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6 space-y-6">
          <p className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
            Interactive Skill Scenarios
          </p>
          {SLIDER_KEYS.map(({ key, label }) => {
            const baseline = data.user.skills[key] ?? 0;
            const current = simSkills[key] ?? baseline;
            const diff = current - baseline;
            return (
              <div key={key}>
                <div className="flex items-baseline justify-between text-sm mb-2">
                  <span className="font-medium text-[#1D1D1F] dark:text-white">{label}</span>
                  <span className="font-mono text-xs tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                    <span className="text-[#1D1D1F] dark:text-white font-semibold">{current}</span>
                    {diff !== 0 && (
                      <span className={diff > 0 ? 'ml-1.5 text-[#0071E3]' : 'ml-1.5 text-[#DC2626]'}>
                        {diff > 0 ? `+${diff}` : diff}
                      </span>
                    )}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={current}
                  onChange={(e) =>
                    setSimSkills((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                  }
                  className="apple-slider w-full"
                  aria-label={`Simulate ${label} score`}
                />
              </div>
            );
          })}
        </div>

        {/* Live Projection Output */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
            <div className="flex flex-col items-center">
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-3">Current Readiness</p>
              <ReadinessRing value={currentReadiness} size={132} strokeWidth={9} />
            </div>
            <div className="text-center">
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">Projected Shift</p>
              <p
                className={`mt-1 font-display text-4xl font-bold tabular-nums ${
                  delta >= 0 ? 'text-[#0071E3]' : 'text-[#DC2626]'
                }`}
              >
                <AnimatedNumber value={delta} decimals={1} suffix=" pts" />
              </p>
              <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                {delta > 0
                  ? 'Stronger offer readiness'
                  : delta < 0
                  ? 'Lower than baseline'
                  : 'Move a slider to simulate'}
              </p>
            </div>
            <div className="flex flex-col items-center">
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-3">Projected Readiness</p>
              <ReadinessRing value={projectedReadiness} size={132} strokeWidth={9} />
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6 flex-1">
            <div className="mb-4">
              <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white">
                Role Compatibility Comparison
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                Current match (neutral) vs projected match (blue)
              </p>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roleChartData} barGap={4}>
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
                  <Bar dataKey="Current" fill={darkMode ? '#3A3A3C' : '#D2D2D7'} radius={[5, 5, 0, 0]} />
                  <Bar dataKey="Projected" fill="#0071E3" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
