import React, { useCallback, useEffect, useState } from 'react';
import { LogOut, Moon, Plus, Sun, Trash2, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../../lib/api.ts';
import type { AdminOverviewStats, AssessmentRecord, JobRole, SkillDefinition } from '../../../shared/types.ts';
import { SkeletonBlock, SkillMarkLogo } from '../Primitives.tsx';
import { useTheme, useToast } from '../Providers.tsx';

export function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const { darkMode, toggleDarkMode } = useTheme();
  const { notify } = useToast();
  const [tab, setTab] = useState<'overview' | 'students' | 'roles' | 'assessments'>('overview');
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [roles, setRoles] = useState<JobRole[]>([]);
  const [skills, setSkills] = useState<SkillDefinition[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Engineering');
  const [newSummary, setNewSummary] = useState('');
  const [newSalary, setNewSalary] = useState('$90K – $140K');
  const [newDemand, setNewDemand] = useState<'Very High' | 'High' | 'Steady'>('High');
  const [reqSkillKey, setReqSkillKey] = useState('java');
  const [reqScore, setReqScore] = useState(80);
  const [reqList, setReqList] = useState<{ skillKey: string; skillName: string; requiredScore: number; weight: number }[]>([
    { skillKey: 'java', skillName: 'Java', requiredScore: 85, weight: 1.2 },
    { skillKey: 'dsa', skillName: 'DSA', requiredScore: 85, weight: 1.4 },
  ]);

  const load = useCallback(async () => {
    try {
      const res = await api.getAdminOverview();
      setStats(res.stats);
      setRoles(res.jobRoles);
      setSkills(res.skillCatalog);
      setAssessments(res.recentAssessments);
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddReq = () => {
    const def = skills.find((s) => s.key === reqSkillKey);
    if (!def) return;
    setReqList((prev) => [
      ...prev.filter((r) => r.skillKey !== def.key),
      { skillKey: def.key, skillName: def.name, requiredScore: Number(reqScore), weight: 1.2 },
    ]);
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createJobRole({
        title: newTitle,
        category: newCategory,
        summary: newSummary,
        medianSalaryRange: newSalary,
        demandLevel: newDemand,
        requirements: reqList,
      });
      setRoleModalOpen(false);
      setNewTitle('');
      setNewSummary('');
      await load();
      notify('New job role published and indexed for matching.');
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleDeleteRole = async (roleId: string, title: string) => {
    try {
      await api.deleteJobRole(roleId);
      await load();
      notify(`Removed job role: ${title}`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleDeleteStudent = async (id: string, name: string) => {
    try {
      await api.deleteStudent(id);
      await load();
      notify(`Removed student record: ${name}`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111113] text-[#1D1D1F] dark:text-[#F5F5F7]">
      <header className="sticky top-0 z-30 h-16 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7]/85 dark:bg-[#111113]/85 backdrop-blur-xl px-6">
        <div className="mx-auto max-w-6xl h-full flex items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <SkillMarkLogo size={22} />
            <span className="font-display text-sm font-bold tracking-tight">SkillSync Admin</span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
            {([
              ['overview', 'Overview'],
              ['students', 'Candidates'],
              ['roles', 'Job Roles'],
              ['assessments', 'Assessments'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`whitespace-nowrap transition-colors ${
                  tab === key
                    ? 'text-[#0071E3] font-semibold'
                    : 'hover:text-[#1D1D1F] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle theme"
              className="p-2 rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] dark:border-white/[0.14] px-3.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 space-y-8">
        {/* Mobile Tab Strip */}
        <div className="flex md:hidden gap-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.06] p-1 overflow-x-auto">
          {([
            ['overview', 'Overview'],
            ['students', 'Candidates'],
            ['roles', 'Job Roles'],
            ['assessments', 'Assessments'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                tab === key ? 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white shadow-sm' : 'text-[#6E6E73]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading || !stats ? (
          <div className="space-y-6">
            <SkeletonBlock className="h-10 w-64" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <SkeletonBlock className="h-24" />
              <SkeletonBlock className="h-24" />
              <SkeletonBlock className="h-24" />
              <SkeletonBlock className="h-24" />
            </div>
            <SkeletonBlock className="h-72" />
          </div>
        ) : (
          <>
            {tab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
                    Platform Overview
                  </h1>
                  <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                    Cohort readiness analytics, department benchmarks, and MergeSort candidate rankings.
                  </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Active Students', value: stats.totalStudents },
                    { label: 'Average Readiness', value: `${stats.averageReadiness}%` },
                    { label: 'Job Roles Indexed', value: stats.totalJobRoles },
                    { label: 'Assessments Logged', value: stats.totalAssessments },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-5"
                    >
                      <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">{kpi.label}</p>
                      <p className="mt-1.5 font-display text-3xl font-bold tabular-nums text-[#1D1D1F] dark:text-white">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
                    <h2 className="font-display text-base font-semibold mb-1">
                      Department-Wise Readiness
                    </h2>
                    <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-5">
                      Average readiness score by academic department
                    </p>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats.departmentBreakdown} barCategoryGap="30%">
                          <XAxis
                            dataKey="department"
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
                          <Bar dataKey="averageReadiness" fill="#0071E3" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
                    <h2 className="font-display text-base font-semibold mb-1">
                      Top Ranked Candidates
                    </h2>
                    <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-4">
                      Sorted deterministically via MergeSort O(n log n)
                    </p>
                    <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                      {stats.rankedCandidates.slice(0, 6).map((c) => (
                        <div key={c.id} className="py-3 flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              #{c.rank} {c.name}
                            </p>
                            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] truncate">
                              {c.department} · Strongest: {c.topSkill}
                            </p>
                          </div>
                          <span className="font-mono text-sm font-semibold tabular-nums text-[#0071E3] shrink-0">
                            {c.readinessScore}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'students' && (
              <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
                <div className="mb-5">
                  <h1 className="font-display text-2xl font-bold tracking-tight">Candidate Ranking & Management</h1>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                    Ranked by overall readiness score using MergeSort.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-black/[0.06] dark:border-white/[0.08] text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                        <th className="py-2.5 font-medium">Rank</th>
                        <th className="py-2.5 font-medium">Student</th>
                        <th className="py-2.5 font-medium">Department</th>
                        <th className="py-2.5 font-medium">Top Skill</th>
                        <th className="py-2.5 font-medium">Gap Area</th>
                        <th className="py-2.5 font-medium text-right">Readiness</th>
                        <th className="py-2.5 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                      {stats.rankedCandidates.map((c) => (
                        <tr key={c.id}>
                          <td className="py-3 font-mono tabular-nums text-[#6E6E73]">#{c.rank}</td>
                          <td className="py-3">
                            <p className="font-medium text-[#1D1D1F] dark:text-white">{c.name}</p>
                            <p className="text-xs text-[#6E6E73]">{c.email}</p>
                          </td>
                          <td className="py-3 text-[#6E6E73] dark:text-[#A1A1A6]">{c.department}</td>
                          <td className="py-3">{c.topSkill}</td>
                          <td className="py-3 text-[#6E6E73]">{c.weakestSkill}</td>
                          <td className="py-3 font-mono font-semibold text-right tabular-nums text-[#0071E3]">
                            {c.readinessScore}%
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteStudent(c.id, c.name)}
                              aria-label={`Remove ${c.name}`}
                              className="p-1.5 rounded-lg text-[#6E6E73] hover:text-[#DC2626] hover:bg-[#DC2626]/[0.06]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'roles' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight">Job Roles & Skill Benchmarks</h1>
                    <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                      Changes immediately recalculate student compatibility and gap queues.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoleModalOpen(true)}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] px-4 py-2 text-xs font-medium text-white transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Job Role</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {roles.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                              {r.category} · {r.medianSalaryRange}
                            </p>
                            <h3 className="font-display text-lg font-bold mt-0.5">{r.title}</h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteRole(r.id, r.title)}
                            aria-label={`Delete ${r.title}`}
                            className="p-1.5 rounded-lg text-[#6E6E73] hover:text-[#DC2626]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-2 text-xs text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                          {r.summary}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] text-xs text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums">
                        {r.requirements.map((req) => `${req.skillName} ${req.requiredScore}%`).join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'assessments' && (
              <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6">
                <h1 className="font-display text-2xl font-bold tracking-tight mb-4">Recent Platform Assessments</h1>
                <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                  {assessments.map((a) => (
                    <div key={a.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">{a.title}</p>
                        <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums">
                          {a.category} · {new Date(a.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#0071E3]">
                        {a.score}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Add Job Role Modal */}
      {roleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setRoleModalOpen(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-1.5 text-[#6E6E73]"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="font-display text-xl font-bold mb-4">Add Job Role</h2>
            <form onSubmit={handleCreateRole} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Role Title</label>
                  <input
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Cloud Engineer"
                    className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Category</label>
                  <input
                    required
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Role Summary</label>
                <textarea
                  required
                  rows={2}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Salary Range</label>
                  <input
                    required
                    value={newSalary}
                    onChange={(e) => setNewSalary(e.target.value)}
                    className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Demand Level</label>
                  <select
                    value={newDemand}
                    onChange={(e) => setNewDemand(e.target.value as 'Very High' | 'High' | 'Steady')}
                    className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3 py-2 text-sm"
                  >
                    <option>Very High</option>
                    <option>High</option>
                    <option>Steady</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
                <p className="text-xs font-medium mb-2">Skill Requirements</p>
                <div className="flex gap-2 mb-3">
                  <select
                    value={reqSkillKey}
                    onChange={(e) => setReqSkillKey(e.target.value)}
                    className="flex-1 rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3 py-1.5 text-xs"
                  >
                    {skills.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={reqScore}
                    onChange={(e) => setReqScore(Number(e.target.value))}
                    className="w-20 rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={handleAddReq}
                    className="rounded-xl bg-[#1D1D1F] dark:bg-white text-white dark:text-[#111113] px-3 py-1.5 text-xs font-medium"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1.5">
                  {reqList.map((req) => (
                    <div key={req.skillKey} className="flex items-center justify-between text-xs py-1">
                      <span>{req.skillName} — {req.requiredScore}% required</span>
                      <button
                        type="button"
                        onClick={() => setReqList((p) => p.filter((x) => x.skillKey !== req.skillKey))}
                        className="text-[#DC2626]"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRoleModalOpen(false)}
                  className="rounded-full border border-black/[0.12] px-4 py-2 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#0071E3] text-white px-5 py-2 text-xs font-medium hover:bg-[#0077ED]"
                >
                  Publish Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
