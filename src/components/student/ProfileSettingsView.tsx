import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { api, type WorkspacePayload } from '../../lib/api.ts';
import { SafeAvatar } from '../Primitives.tsx';
import { useTheme, useToast } from '../Providers.tsx';

export function ProfileSettingsView({
  data,
  mode,
  onRefresh,
  onLogout,
}: {
  data: WorkspacePayload;
  mode: 'profile' | 'settings';
  onRefresh: () => Promise<void>;
  onLogout: () => void;
}) {
  const { notify } = useToast();
  const { darkMode, toggleDarkMode } = useTheme();
  const [name, setName] = useState(data.user.name);
  const [department, setDepartment] = useState(data.user.department);
  const [graduationYear, setGraduationYear] = useState(data.user.graduationYear);
  const [targetRoleId, setTargetRoleId] = useState(data.user.targetRoleId);
  const [bio, setBio] = useState(data.user.bio);
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile({
        name,
        department,
        graduationYear: Number(graduationYear),
        targetRoleId,
        bio,
      });
      await onRefresh();
      notify('Profile updated.');
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'settings') {
    return (
      <div className="max-w-2xl space-y-8">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
            Manage appearance and active session preferences.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          <div className="p-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#1D1D1F] dark:text-white">Appearance</p>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                Switch between light #F5F5F7 and dark #111113 workspace themes.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleDarkMode}
              className="inline-flex items-center gap-2 rounded-full border border-black/[0.12] dark:border-white/[0.14] px-4 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors whitespace-nowrap"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>

          <div className="p-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#1D1D1F] dark:text-white">Session</p>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                Signed in as {data.user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-full border border-[#DC2626]/30 text-[#DC2626] px-4 py-2 text-xs font-medium hover:bg-[#DC2626]/[0.06] transition-colors whitespace-nowrap"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
          Profile
        </h1>
        <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
          Keep your academic details and career target up to date.
        </p>
      </div>

      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-6 space-y-5"
      >
        <div className="flex items-center gap-4 pb-5 border-b border-black/[0.06] dark:border-white/[0.08]">
          <SafeAvatar src={data.user.avatarUrl} name={data.user.name} size="lg" />
          <div>
            <p className="font-display text-lg font-bold text-[#1D1D1F] dark:text-white">
              {data.user.name}
            </p>
            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
              {data.user.email} · {data.user.department}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#E5E5EA] mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3.5 py-2.5 text-sm text-[#1D1D1F] dark:text-white focus:outline-none focus:border-[#0071E3]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#E5E5EA] mb-1">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3.5 py-2.5 text-sm text-[#1D1D1F] dark:text-white focus:outline-none focus:border-[#0071E3]"
            >
              <option>Computer Science</option>
              <option>Information Technology</option>
              <option>Data Science</option>
              <option>Electronics & CS</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#E5E5EA] mb-1">
              Graduation Year
            </label>
            <input
              type="number"
              min={2022}
              max={2032}
              value={graduationYear}
              onChange={(e) => setGraduationYear(Number(e.target.value))}
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3.5 py-2.5 text-sm tabular-nums text-[#1D1D1F] dark:text-white focus:outline-none focus:border-[#0071E3]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#E5E5EA] mb-1">
              Target Job Role
            </label>
            <select
              value={targetRoleId}
              onChange={(e) => setTargetRoleId(e.target.value)}
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3.5 py-2.5 text-sm text-[#1D1D1F] dark:text-white focus:outline-none focus:border-[#0071E3]"
            >
              {data.jobRoles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#E5E5EA] mb-1">
            Bio
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#111113] px-3.5 py-2.5 text-sm text-[#1D1D1F] dark:text-white focus:outline-none focus:border-[#0071E3]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-60 px-6 py-2.5 text-xs font-medium text-white transition-colors"
          >
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
