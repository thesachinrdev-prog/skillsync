import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api, type WorkspacePayload } from '../../lib/api.ts';
import type { SkillGapItem } from '../../../shared/types.ts';
import { useTheme, useToast } from '../Providers.tsx';

export function SkillsView({
  data,
  mode,
  onRefresh,
}: {
  data: WorkspacePayload;
  mode: 'skills' | 'gaps';
  onRefresh: () => Promise<void>;
}) {
  const { notify } = useToast();
  const { darkMode } = useTheme();
  const [draftSkills, setDraftSkills] = useState<Record<string, number>>(data.user.skills);
  const [saving, setSaving] = useState(false);

  const [selectedRoleId, setSelectedRoleId] = useState(data.targetRoleId || data.jobRoles[0]?.id || '');
  const [gaps, setGaps] = useState<SkillGapItem[]>(data.skillGaps);
  const [loadingGaps, setLoadingGaps] = useState(false);

  useEffect(() => {
    setDraftSkills(data.user.skills);
  }, [data.user.skills]);

  useEffect(() => {
    if (mode !== 'gaps' || !selectedRoleId) return;
    setLoadingGaps(true);
    api
      .getGapsForRole(selectedRoleId)
      .then((res) => setGaps(res.gaps))
      .catch((err) => notify((err as Error).message, 'error'))
      .finally(() => setLoadingGaps(false));
  }, [mode, selectedRoleId, notify]);

  const handleSaveSkills = async () => {
    setSaving(true);
    try {
      await api.updateSkills(draftSkills);
      await onRefresh();
      notify('Skills saved and career readiness recalculated.');
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'skills') {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
              My Skills
            </h1>
            <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
              Adjust your verified proficiency levels. Saving updates job matching, gaps, and your roadmap.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveSkills}
            className="self-start sm:self-auto rounded-full bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-60 px-5 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap"
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {data.skillCatalog.map((skill) => {
            const val = draftSkills[skill.key] ?? 0;
            return (
              <div
                key={skill.key}
                className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">{skill.category}</p>
                    <h3 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white mt-0.5">
                      {skill.name}
                    </h3>
                  </div>
                  <span className="font-mono text-lg font-bold tabular-nums text-[#0071E3]">
                    {val}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                  {skill.description}
                </p>
                <div className="mt-4">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={val}
                    onChange={(e) =>
                      setDraftSkills((prev) => ({ ...prev, [skill.key]: Number(e.target.value) }))
                    }
                    className="apple-slider w-full"
                    aria-label={`${skill.name} proficiency`}
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums">
                    <span>0</span>
                    <span>Mastery target: {skill.masteryThreshold}</span>
                    <span>100</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Skill Gap Analysis Mode
  const activeRole = data.jobRoles.find((r) => r.id === selectedRoleId);
  const chartData = gaps.map((g) => ({
    name: g.skillName,
    Current: g.currentScore,
    Required: g.requiredScore,
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
            Skill Gap Analysis
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
            Prioritized via Max-Heap Priority Queue comparing your current score against role requirements.
          </p>
        </div>
        <select
          value={selectedRoleId}
          onChange={(e) => setSelectedRoleId(e.target.value)}
          className="rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3.5 py-2 text-sm text-[#1D1D1F] dark:text-white focus:outline-none focus:border-[#0071E3]"
          aria-label="Select target role for gap analysis"
        >
          {data.jobRoles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title}
            </option>
          ))}
        </select>
      </div>

      {/* Side-by-Side Comparison Chart */}
      <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
        <div className="mb-4">
          <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white">
            Current vs Required — {activeRole?.title}
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            Blue bars represent your verified proficiency. Neutral bars indicate the target benchmark.
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={6}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6E6E73', fontSize: 12 }}
              />
              <YAxis
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6E6E73', fontSize: 12 }}
                width={32}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: darkMode ? '#1C1C1E' : '#FFFFFF',
                  borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="Current" fill="#0071E3" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Required" fill={darkMode ? '#3A3A3C' : '#D2D2D7'} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Priority Queue Ordered Table */}
      <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] overflow-hidden">
        <div className="px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08]">
          <h2 className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white">
            Priority Queue Order
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            Priority = (Required − Current) × Role Importance Weight
          </p>
        </div>
        {loadingGaps ? (
          <p className="p-8 text-sm text-[#6E6E73] text-center">Calculating prioritized skill gaps…</p>
        ) : (
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {gaps.map((g, idx) => (
              <div
                key={g.skillKey}
                className="px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
              >
                <div className="lg:col-span-3">
                  <p className="text-xs font-mono text-[#6E6E73] dark:text-[#A1A1A6]">
                    Priority #{idx + 1} · {g.priorityLevel}
                  </p>
                  <p className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white mt-0.5">
                    {g.skillName}
                  </p>
                </div>
                <div className="lg:col-span-3 flex items-center gap-6 tabular-nums">
                  <div>
                    <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Current</p>
                    <p className="font-mono text-sm font-semibold text-[#1D1D1F] dark:text-white">{g.currentScore}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Required</p>
                    <p className="font-mono text-sm font-semibold text-[#1D1D1F] dark:text-white">{g.requiredScore}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">Gap</p>
                    <p className={`font-mono text-sm font-semibold ${g.gap > 0 ? 'text-[#0071E3]' : 'text-[#16A34A]'}`}>
                      {g.gap > 0 ? `-${g.gap}` : 'Met'}
                    </p>
                  </div>
                </div>
                <div className="lg:col-span-6">
                  <p className="text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                    {g.recommendation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
