import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronRight,
  Moon,
  Sun,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ReadinessRing, SkillMarkLogo } from './Primitives.tsx';
import { useTheme } from './Providers.tsx';

export function LandingPage({
  onOpenAuth,
  onDemoStudent,
}: {
  onOpenAuth: (tab: 'login' | 'register' | 'admin') => void;
  onDemoStudent: () => void;
}) {
  const { darkMode, toggleDarkMode } = useTheme();
  const [simDsa, setSimDsa] = useState(55);
  const [simNode, setSimNode] = useState(50);
  const [simMongo, setSimMongo] = useState(45);

  const heroMetrics = useMemo(
    () => [
      { label: 'Technical Skills', value: 78 },
      { label: 'DSA Proficiency', value: 55 },
      { label: 'Aptitude', value: 76 },
      { label: 'Communication', value: 78 },
      { label: 'Job Compatibility', value: 72 },
    ],
    []
  );

  const simulatedMetrics = useMemo(() => {
    const base = { java: 85, react: 70, aptitude: 76, communication: 78 };
    const overall =
      base.java * 0.16 +
      simDsa * 0.22 +
      base.react * 0.16 +
      simNode * 0.15 +
      simMongo * 0.13 +
      base.aptitude * 0.1 +
      base.communication * 0.08;

    const fullStackCompat = Math.round(
      ((Math.min(82, 85) * 1.1 +
        Math.min(base.react, 85) * 1.3 +
        Math.min(simNode, 85) * 1.3 +
        Math.min(simMongo, 80) * 1.2 +
        Math.min(simDsa, 85) * 1.4 +
        Math.min(84, 80) * 0.9) /
        (85 * 1.1 + 85 * 1.3 + 85 * 1.3 + 80 * 1.2 + 85 * 1.4 + 80 * 0.9)) *
        100
    );

    const backendCompat = Math.round(
      ((Math.min(base.java, 85) * 1.3 +
        Math.min(simNode, 85) * 1.3 +
        Math.min(simMongo, 85) * 1.4 +
        Math.min(simDsa, 85) * 1.4 +
        Math.min(42, 75) * 1.1) /
        (85 * 1.3 + 85 * 1.3 + 85 * 1.4 + 85 * 1.4 + 75 * 1.1)) *
        100
    );

    const sweCompat = Math.round(
      ((Math.min(base.java, 85) * 1.2 +
        Math.min(simDsa, 90) * 1.6 +
        Math.min(base.aptitude, 80) * 1.0 +
        Math.min(base.communication, 80) * 1.0 +
        Math.min(42, 75) * 1.2 +
        Math.min(82, 75) * 0.9) /
        (85 * 1.2 + 90 * 1.6 + 80 * 1.0 + 80 * 1.0 + 75 * 1.2 + 75 * 0.9)) *
        100
    );

    return {
      overall: Math.round(overall * 10) / 10,
      roles: [
        { name: 'Full Stack', score: fullStackCompat },
        { name: 'Backend', score: backendCompat },
        { name: 'Software Eng', score: sweCompat },
      ],
    };
  }, [simDsa, simNode, simMongo]);

  const roleExamples = [
    {
      title: 'Full Stack Developer',
      score: 72,
      matched: 'JavaScript · React · HTML & CSS',
      missing: 'DSA (+30) · Node.js (+35) · MongoDB (+35)',
    },
    {
      title: 'Backend Developer',
      score: 68,
      matched: 'Java · API Fundamentals',
      missing: 'MongoDB (+40) · System Design (+33)',
    },
    {
      title: 'Java Developer',
      score: 81,
      matched: 'Java · Aptitude · Core OOP',
      missing: 'DSA (+30) · MongoDB (+30)',
    },
  ];

  const roadmapSteps = [
    { label: 'JavaScript', state: 'Completed', score: 82 },
    { label: 'React', state: 'In Progress', score: 70 },
    { label: 'Node.js', state: 'In Progress', score: 50 },
    { label: 'MongoDB', state: 'Next Focus', score: 45 },
    { label: 'Full Stack', state: 'Locked', score: 48 },
  ];

  return (
    <div id="home" className="min-h-screen bg-[#F5F5F7] dark:bg-[#111113] text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7]/85 dark:bg-[#111113]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 h-16">
          <a
            href="#home"
            className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-[#1D1D1F] dark:text-white whitespace-nowrap shrink-0"
          >
            <SkillMarkLogo size={22} />
            <span>SkillSync AI</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
            <a href="#features" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#career-paths" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Career Paths
            </a>
            <a href="#simulator" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Simulator
            </a>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="rounded-full bg-[#0071E3] hover:bg-[#0077ED] px-4 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] tracking-wide mb-4">
            Career Readiness · Skill Gap Engine · Personalized Roadmaps
          </p>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl sm:text-5xl lg:text-[60px] font-bold tracking-[-0.03em] leading-[1.06] text-[#1D1D1F] dark:text-white"
          >
            Your skills. Your future. Your direction.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]"
          >
            Discover your career readiness, identify hidden skill gaps, and build a prerequisite-ordered roadmap toward your target engineering role.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={onDemoStudent}
              className="inline-flex items-center gap-2 rounded-full bg-[#0071E3] hover:bg-[#0077ED] px-6 py-3 text-sm font-medium text-white transition-colors whitespace-nowrap"
            >
              <span>Discover Your Potential</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="#features"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] hover:bg-[#FAFAFC] dark:hover:bg-[#29292D] px-6 py-3 text-sm font-medium text-[#1D1D1F] dark:text-white transition-colors whitespace-nowrap"
            >
              <span>Explore Features</span>
              <ChevronRight className="h-4 w-4 text-[#6E6E73]" />
            </a>
          </motion.div>
        </div>

        {/* Realistic Product Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 rounded-3xl bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] shadow-[0_24px_80px_-24px_rgba(0,0,0,0.12)] overflow-hidden"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08]">
            <div>
              <p className="text-sm font-semibold text-[#1D1D1F] dark:text-white">
                Good morning, Sachin.
              </p>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                Target role: Full Stack Developer · Updated from latest benchmark
              </p>
            </div>
            <button
              type="button"
              onClick={toggleDarkMode}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
              aria-label="Toggle color theme"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{darkMode ? 'Light' : 'Dark'} preview</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 lg:p-10 items-center">
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              <ReadinessRing
                value={66.9}
                size={180}
                strokeWidth={12}
                label="Overall Readiness"
                sublabel="+5.2 vs last month"
              />
              <p className="mt-4 text-xs text-[#6E6E73] dark:text-[#A1A1A6] max-w-[220px]">
                Calculated across technical depth, DSA, aptitude, and communication.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-4">
              {heroMetrics.map((item) => (
                <div key={item.label}>
                  <div className="flex items-baseline justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#1D1D1F] dark:text-[#E5E5EA]">
                      {item.label}
                    </span>
                    <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                      {item.value}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.1] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-[#0071E3]"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-3 space-y-4 lg:border-l lg:border-black/[0.06] dark:lg:border-white/[0.08] lg:pl-7">
              <p className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                Highest Priority Gaps
              </p>
              <div className="space-y-3.5">
                {[
                  { skill: 'Node.js', current: 50, req: 85, gap: 35 },
                  { skill: 'MongoDB', current: 45, req: 80, gap: 35 },
                  { skill: 'DSA', current: 55, req: 85, gap: 30 },
                ].map((g) => (
                  <div key={g.skill} className="flex items-baseline justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#1D1D1F] dark:text-white">
                        {g.skill}
                      </p>
                      <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums">
                        {g.current} / {g.req} target
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#0071E3] tabular-nums">
                      +{g.gap}
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={onDemoStudent}
                className="w-full mt-2 rounded-xl bg-[#1D1D1F] dark:bg-white text-white dark:text-[#111113] py-2.5 text-xs font-medium hover:opacity-90 transition-opacity"
              >
                Open Live Workspace
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Editorial Studio Split */}
      <section id="features" className="border-t border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#161618] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-medium text-[#0071E3] mb-3">
                  01. Intelligent Skill Analysis
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
                  Clarity on every strength and every blind spot.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                  Instead of vague percentages, SkillSync AI evaluates your actual proficiency against weighted role benchmarks using hash-indexed lookup and priority-queue ranking.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-black/[0.06] dark:border-white/[0.08] grid grid-cols-2 gap-6">
                <div>
                  <p className="font-display text-2xl font-bold tabular-nums text-[#1D1D1F] dark:text-white">
                    6 Core Roles
                  </p>
                  <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                    Weighted competency models
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold tabular-nums text-[#1D1D1F] dark:text-white">
                    5 Algorithms
                  </p>
                  <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                    HashMap, Heap, DAG, MergeSort, Search
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 overflow-hidden rounded-3xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08]">
              <img
                src="/src/assets/images/hero_workspace_editorial_1798000270875.jpg"
                alt="Minimal engineering workspace bathed in natural daylight"
                referrerPolicy="no-referrer"
                className="w-full h-full min-h-[280px] max-h-[420px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Personalized Career Roadmap & Graph Ordering */}
      <section id="how-it-works" className="py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0071E3] mb-3">
              02. Personalized Career Roadmap
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
              Learn in the exact order prerequisites unlock.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
              A directed acyclic graph orders skills topologically so you never waste hours studying advanced systems before core foundations are solid.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-5 gap-4">
            {roadmapSteps.map((step, idx) => (
              <div
                key={step.label}
                className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.08] p-5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                  <span className="font-mono tabular-nums">0{idx + 1}</span>
                  <span>{step.state}</span>
                </div>
                <div className="mt-6">
                  <p className="font-display text-lg font-semibold text-[#1D1D1F] dark:text-white">
                    {step.label}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                    <span>Proficiency</span>
                    <span className="font-mono text-[#1D1D1F] dark:text-white">{step.score}%</span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-black/[0.06] dark:bg-white/[0.1] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${step.state === 'Locked' ? 'bg-[#86868B]' : 'bg-[#0071E3]'}`}
                      style={{ width: `${step.score}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Job Role Compatibility */}
      <section id="career-paths" className="border-t border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#161618] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#0071E3] mb-3">
                03. Job Role Compatibility
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
                Transparent matching grounded in real skill benchmarks.
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
              Every compatibility percentage is computed deterministically from your skill profile and each role&apos;s weighted competency requirements.
            </p>
          </div>

          <div className="divide-y divide-black/[0.07] dark:divide-white/[0.08] border-y border-black/[0.07] dark:border-white/[0.08]">
            {roleExamples.map((role) => (
              <div
                key={role.title}
                className="py-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
              >
                <div className="md:col-span-4">
                  <h3 className="font-display text-xl font-semibold text-[#1D1D1F] dark:text-white">
                    {role.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                    Matching: {role.matched}
                  </p>
                </div>
                <div className="md:col-span-5">
                  <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mb-1.5">
                    Missing to reach target benchmark
                  </p>
                  <p className="text-sm font-medium text-[#1D1D1F] dark:text-[#E5E5EA]">
                    {role.missing}
                  </p>
                </div>
                <div className="md:col-span-3 md:text-right">
                  <span className="font-display text-3xl font-bold tabular-nums text-[#0071E3]">
                    {role.score}%
                  </span>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">compatibility</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive What-If Career Simulator */}
      <section id="simulator" className="py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#0071E3] mb-3">
                04. What-If Career Simulator
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
                Model your next 60 days before you spend them.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                Move any slider to see how raising a single skill immediately transforms your overall readiness and job compatibility.
              </p>

              <div className="mt-8 space-y-6">
                {[
                  { label: 'DSA', value: simDsa, setter: setSimDsa },
                  { label: 'Node.js', value: simNode, setter: setSimNode },
                  { label: 'MongoDB', value: simMongo, setter: setSimMongo },
                ].map((ctrl) => (
                  <div key={ctrl.label}>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium text-[#1D1D1F] dark:text-white">
                        {ctrl.label}
                      </span>
                      <span className="font-mono tabular-nums text-[#0071E3] font-semibold">
                        {ctrl.value} / 100
                      </span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={100}
                      value={ctrl.value}
                      onChange={(e) => ctrl.setter(Number(e.target.value))}
                      className="apple-slider w-full"
                      aria-label={`Simulate ${ctrl.label} score`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] p-7 lg:p-9">
              <div className="flex items-baseline justify-between mb-6">
                <div>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                    Projected Overall Readiness
                  </p>
                  <p className="font-display text-4xl font-bold tabular-nums text-[#1D1D1F] dark:text-white mt-1">
                    {simulatedMetrics.overall}%
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#0071E3]">
                  {simulatedMetrics.overall >= 66.9 ? '+' : ''}
                  {(simulatedMetrics.overall - 66.9).toFixed(1)} vs current
                </span>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={simulatedMetrics.roles} barCategoryGap="28%">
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
                      width={34}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(0,113,227,0.06)' }}
                      contentStyle={{
                        backgroundColor: darkMode ? '#1C1C1E' : '#FFFFFF',
                        borderColor: darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="score" fill="#0071E3" radius={[8, 8, 4, 4]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explainable Recommendations & Architecture Visual */}
      <section id="about" className="border-t border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#161618] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 overflow-hidden rounded-3xl border border-black/[0.06] dark:border-white/[0.08]">
            <img
              src="/src/assets/images/career_path_editorial_1798000271790.jpg"
              alt="Clean glass and concrete architectural staircase symbolizing career progression"
              referrerPolicy="no-referrer"
              className="w-full h-full min-h-[260px] max-h-[380px] object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#0071E3] mb-3">
              05. Explainable Recommendations
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
              Every recommendation shows its exact math.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
              No black-box scores. Each priority is ordered by a max-heap priority queue multiplying your exact skill deficit by the role&apos;s competency weight, paired with concrete study actions.
            </p>
            <div className="mt-8 space-y-3 text-sm text-[#1D1D1F] dark:text-[#E5E5EA]">
              <p className="pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
                <span className="font-semibold">Priority Queue:</span> surfaces the highest-impact gaps first.
              </p>
              <p className="pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
                <span className="font-semibold">Topological DAG:</span> unlocks advanced topics only after prerequisites.
              </p>
              <p>
                <span className="font-semibold">MergeSort & Binary Search:</span> deterministic cohort ranking and threshold lookup.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 text-center px-6">
        <div className="mx-auto max-w-2xl">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
            Start with clarity today.
          </h2>
          <p className="mt-4 text-base text-[#6E6E73] dark:text-[#A1A1A6]">
            Explore Sachin&apos;s interactive demo profile immediately, or create your own personal readiness workspace.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onDemoStudent}
              className="inline-flex items-center gap-2 rounded-full bg-[#0071E3] hover:bg-[#0077ED] px-7 py-3 text-sm font-medium text-white transition-colors"
            >
              <span>Launch Demo Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('admin')}
              className="rounded-full border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-7 py-3 text-sm font-medium text-[#1D1D1F] dark:text-white hover:bg-[#FAFAFC] dark:hover:bg-[#29292D] transition-colors"
            >
              Administrator Console
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-black/[0.06] dark:border-white/[0.08] py-10 px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
          <div className="flex items-center gap-2">
            <SkillMarkLogo size={18} />
            <span className="font-medium text-[#1D1D1F] dark:text-white">SkillSync AI</span>
            <span aria-hidden="true">·</span>
            <span>Career Readiness & Skill Gap Platform</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors">Features</a>
            <a href="#career-paths" className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors">Career Paths</a>
            <button type="button" onClick={() => onOpenAuth('login')} className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors">
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
