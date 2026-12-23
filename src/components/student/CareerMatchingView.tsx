import React, { useState } from 'react';
import { api, type WorkspacePayload } from '../../lib/api.ts';
import { useToast } from '../Providers.tsx';

export function CareerMatchingView({
  data,
  onRefresh,
}: {
  data: WorkspacePayload;
  onRefresh: () => Promise<void>;
}) {
  const { notify } = useToast();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const setTargetRole = async (roleId: string, title: string) => {
    setUpdatingId(roleId);
    try {
      await api.updateProfile({ targetRoleId: roleId });
      await onRefresh();
      notify(`Target role updated to ${title}.`);
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
          Career Matching
        </h1>
        <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
          Compatibility is computed deterministically from your verified skill scores and each role&apos;s weighted benchmarks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {data.jobMatches.map((match) => {
          const isTarget = data.user.targetRoleId === match.role.id;
          return (
            <div
              key={match.role.id}
              className={`rounded-2xl bg-white dark:bg-[#1C1C1E] border p-6 flex flex-col justify-between transition-colors ${
                isTarget
                  ? 'border-[#0071E3]/60'
                  : 'border-black/[0.07] dark:border-white/[0.08]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                      {match.role.category} · {match.role.medianSalaryRange}
                    </p>
                    <h2 className="font-display text-xl font-bold text-[#1D1D1F] dark:text-white mt-0.5">
                      {match.role.title}
                    </h2>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display text-3xl font-bold tabular-nums text-[#0071E3]">
                      {match.compatibility}%
                    </p>
                    <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">match</p>
                  </div>
                </div>

                <div className="mt-3 h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0071E3] transition-all duration-300"
                    style={{ width: `${match.compatibility}%` }}
                  />
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                  {match.explanation}
                </p>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
                  <div>
                    <p className="text-xs font-medium text-[#1D1D1F] dark:text-white mb-1.5">
                      Matching Skills
                    </p>
                    <p className="text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                      {match.matchingSkills.length
                        ? match.matchingSkills.map((s) => s.skillName).join(' · ')
                        : 'Build core foundations first.'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#1D1D1F] dark:text-white mb-1.5">
                      Missing / Gap Skills
                    </p>
                    <p className="text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                      {match.missingSkills.length
                        ? match.missingSkills.map((s) => `${s.skillName} (+${s.gap})`).join(' · ')
                        : 'No major skill gaps.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
                <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                  Demand: {match.role.demandLevel}
                </span>
                <button
                  type="button"
                  disabled={isTarget || updatingId === match.role.id}
                  onClick={() => setTargetRole(match.role.id, match.role.title)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    isTarget
                      ? 'bg-[#0071E3]/10 text-[#0071E3] cursor-default'
                      : 'bg-[#1D1D1F] dark:bg-white text-white dark:text-[#111113] hover:opacity-90'
                  }`}
                >
                  {isTarget ? 'Active Target Role' : updatingId === match.role.id ? 'Updating…' : 'Set as Target'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
