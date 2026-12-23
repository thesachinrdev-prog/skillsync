import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';
import { api, setAuthToken } from '../lib/api.ts';
import type { StudentPublic } from '../../shared/types.ts';
import { SkillMarkLogo } from './Primitives.tsx';

type AuthTab = 'login' | 'register' | 'admin';

export function AuthModal({
  open,
  initialTab = 'login',
  onClose,
  onSuccess,
}: {
  open: boolean;
  initialTab?: AuthTab;
  onClose: () => void;
  onSuccess: (user: StudentPublic) => void;
}) {
  const [tab, setTab] = useState<AuthTab>(initialTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [graduationYear, setGraduationYear] = useState(2026);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [adminClaimed, setAdminClaimed] = useState(true);

  useEffect(() => {
    setTab(initialTab);
    setError('');
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) return;
    api
      .getMeta()
      .then((m) => setAdminClaimed(m.adminClaimed))
      .catch(() => {});
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'register') {
        const res = await api.register({
          name,
          email,
          password,
          department,
          graduationYear: Number(graduationYear),
        });
        setAuthToken(res.token);
        onSuccess(res.user);
      } else if (tab === 'admin' && !adminClaimed) {
        const res = await api.claimAdmin({ name, email, password });
        setAuthToken(res.token);
        onSuccess(res.user);
      } else {
        const res = await api.login(email, password);
        if (tab === 'admin' && res.user.role !== 'admin') {
          setAuthToken(null);
          throw new Error('This account does not have administrator permissions.');
        }
        setAuthToken(res.token);
        onSuccess(res.user);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoStudent = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.demoStudentLogin();
      setAuthToken(res.token);
      onSuccess(res.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign in dialog"
              className="absolute top-5 right-5 rounded-lg p-1.5 text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <SkillMarkLogo size={24} />
              <span className="font-display font-bold text-base tracking-tight text-[#1D1D1F] dark:text-white">
                SkillSync AI
              </span>
            </div>

            <h2
              id="auth-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-[#1D1D1F] dark:text-white"
            >
              {tab === 'login'
                ? 'Welcome back.'
                : tab === 'register'
                ? 'Create your profile.'
                : adminClaimed
                ? 'Administrator sign in.'
                : 'Set up administrator access.'}
            </h2>
            <p className="mt-1.5 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
              {tab === 'login'
                ? 'Sign in to view your readiness score, skill gaps, and roadmap.'
                : tab === 'register'
                ? 'Start tracking your career readiness and simulated growth scenarios.'
                : adminClaimed
                ? 'Access cohort readiness analytics, rankings, and job role benchmarks.'
                : 'No administrator account exists yet. Claim the first admin account below.'}
            </p>

            {/* Segmented Mode Control */}
            <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-[#F5F5F7] dark:bg-[#29292D] p-1">
              {([
                ['login', 'Sign In'],
                ['register', 'Register'],
                ['admin', 'Admin'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTab(key);
                    setError('');
                  }}
                  className={`rounded-lg py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                    tab === key
                      ? 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white shadow-sm'
                      : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {(tab === 'register' || (tab === 'admin' && !adminClaimed)) && (
                <div>
                  <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#E5E5EA] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sachin Rao"
                    className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#111113] px-3.5 py-2.5 text-sm text-[#1D1D1F] dark:text-white placeholder:text-[#86868B] focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/15"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#E5E5EA] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#111113] px-3.5 py-2.5 text-sm text-[#1D1D1F] dark:text-white placeholder:text-[#86868B] focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#E5E5EA] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={tab === 'register' || (tab === 'admin' && !adminClaimed) ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tab === 'login' ? 'Enter your password' : 'At least 8 characters'}
                  className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#111113] px-3.5 py-2.5 text-sm text-[#1D1D1F] dark:text-white placeholder:text-[#86868B] focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/15"
                />
              </div>

              {tab === 'register' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#E5E5EA] mb-1">
                      Department
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#111113] px-3 py-2.5 text-sm text-[#1D1D1F] dark:text-white focus:outline-none focus:border-[#0071E3]"
                    >
                      <option>Computer Science</option>
                      <option>Information Technology</option>
                      <option>Data Science</option>
                      <option>Electronics & CS</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#E5E5EA] mb-1">
                      Class Year
                    </label>
                    <input
                      type="number"
                      min={2022}
                      max={2032}
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(Number(e.target.value))}
                      className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#111113] px-3 py-2.5 text-sm tabular-nums text-[#1D1D1F] dark:text-white focus:outline-none focus:border-[#0071E3]"
                    />
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs text-[#DC2626] bg-[#DC2626]/[0.06] border border-[#DC2626]/20 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-60 px-4 py-2.5 text-sm font-medium text-white transition-colors"
              >
                <span>
                  {loading
                    ? 'Please wait…'
                    : tab === 'login'
                    ? 'Sign In'
                    : tab === 'register'
                    ? 'Create Account'
                    : adminClaimed
                    ? 'Sign In as Admin'
                    : 'Claim Administrator Account'}
                </span>
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            {tab !== 'admin' && (
              <div className="mt-5 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDemoStudent}
                  className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#29292D] hover:bg-[#EAEAEF] dark:hover:bg-[#323236] px-4 py-2.5 text-sm font-medium text-[#1D1D1F] dark:text-white transition-colors"
                >
                  Continue with Demo Student (Sachin Rao)
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
