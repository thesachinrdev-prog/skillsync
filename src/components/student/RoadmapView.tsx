import React, { useState } from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import type { WorkspacePayload } from '../../lib/api.ts';
import type { RoadmapNodeResult } from '../../../shared/types.ts';

const STATUS_LABEL: Record<RoadmapNodeResult['status'], string> = {
  completed: 'Completed',
  in_progress: 'In Progress',
  recommended: 'Recommended Next',
  locked: 'Locked Prerequisite',
};

export function RoadmapView({ data }: { data: WorkspacePayload }) {
  const [selected, setSelected] = useState<RoadmapNodeResult | null>(
    data.roadmap.find((n) => n.status === 'recommended' || n.status === 'in_progress') ?? data.roadmap[0] ?? null
  );

  const completedCount = data.roadmap.filter((n) => n.status === 'completed').length;
  const progressPct = data.roadmap.length
    ? Math.round((completedCount / data.roadmap.length) * 100)
    : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
            Learning Roadmap
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
            Ordered via Kahn&apos;s Topological Sort across the prerequisite skill graph.
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">Overall Mastery</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[#0071E3]">
            {completedCount} / {data.roadmap.length} ({progressPct}%)
          </p>
        </div>
      </div>

      {/* Prerequisite Graph Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-3">
          {data.roadmap.map((node) => {
            const isSelected = selected?.key === node.key;
            return (
              <button
                key={node.key}
                type="button"
                onClick={() => setSelected(node)}
                className={`w-full text-left rounded-2xl border p-5 transition-all flex items-center justify-between gap-4 ${
                  isSelected
                    ? 'border-[#0071E3] bg-white dark:bg-[#1C1C1E]'
                    : 'border-black/[0.07] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E] hover:border-black/[0.18] dark:hover:border-white/[0.2]'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`h-9 w-9 rounded-full shrink-0 flex items-center justify-center text-xs font-mono font-semibold tabular-nums ${
                      node.status === 'completed'
                        ? 'bg-[#0071E3] text-white'
                        : node.status === 'locked'
                        ? 'bg-black/[0.06] dark:bg-white/[0.08] text-[#86868B]'
                        : 'bg-[#0071E3]/10 text-[#0071E3]'
                    }`}
                  >
                    {node.status === 'completed' ? (
                      <Check className="h-4 w-4" />
                    ) : node.status === 'locked' ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      node.order
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                      <span>{STATUS_LABEL[node.status]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{node.estimatedHours}h est.</span>
                    </div>
                    <p className="font-display text-base font-semibold text-[#1D1D1F] dark:text-white truncate mt-0.5">
                      {node.label}
                    </p>
                    {node.prerequisites.length > 0 && (
                      <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6] truncate mt-0.5">
                        Requires: {node.prerequisites.join(' → ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right tabular-nums">
                    <p className="font-mono text-sm font-semibold text-[#1D1D1F] dark:text-white">
                      {node.currentScore}%
                    </p>
                    <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                      target {node.masteryThreshold}%
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#86868B]" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Node Detail Inspector */}
        <div className="lg:col-span-4">
          {selected && (
            <div className="sticky top-24 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6 space-y-5">
              <div>
                <p className="text-xs font-medium text-[#0071E3]">
                  Step {selected.order} · {STATUS_LABEL[selected.status]}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#1D1D1F] dark:text-white mt-1">
                  {selected.label}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                  {selected.description}
                </p>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Progress to mastery</span>
                  <span className="font-mono text-[#1D1D1F] dark:text-white">
                    {selected.currentScore} / {selected.masteryThreshold}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0071E3]"
                    style={{
                      width: `${Math.min(100, Math.round((selected.currentScore / selected.masteryThreshold) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
                <p className="text-xs font-medium text-[#1D1D1F] dark:text-white mb-3">
                  Recommended Study Plan
                </p>
                <div className="space-y-3">
                  {selected.resources.map((res) => (
                    <div
                      key={res.title}
                      className="rounded-xl bg-[#F5F5F7] dark:bg-[#29292D] p-3.5"
                    >
                      <p className="text-sm font-medium text-[#1D1D1F] dark:text-white">
                        {res.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                        {res.type} · {res.duration}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
