import express from 'express';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import 'dotenv/config';

import {
  hashPassword,
  requireAdmin,
  requireAuth,
  signToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  binarySearchAssessmentsAtOrAbove,
  buildLearningRoadmapDAG,
  calculateJobMatches,
  calculateOverallReadiness,
  clampScore,
  prioritizeSkillGaps,
  probeJavaDsaEngine,
  rankCandidatesMergeSort,
} from './server/dsaEngine.ts';
import { ASSESSMENT_QUESTIONS } from './server/seedData.ts';
import {
  getDatabaseMode,
  initializeDatabase,
  sanitizePublicUser,
  store,
} from './server/store.ts';
import type { AdminOverviewStats, JobRole } from './shared/types.ts';

const PORT = Number(process.env.PORT || 3000);

// Strictly forbid raw object/operator injection
function sanitizeString(input: unknown, maxLen = 200): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

const RegisterSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(100),
  department: z.string().trim().min(2).max(80).optional(),
  graduationYear: z.number().int().min(2020).max(2035).optional(),
  targetRoleId: z.string().trim().max(60).optional(),
});

const LoginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(100),
});

const AdminClaimSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(100),
});

const ProfileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  department: z.string().trim().min(2).max(80).optional(),
  graduationYear: z.number().int().min(2020).max(2035).optional(),
  targetRoleId: z.string().trim().max(60).optional(),
  bio: z.string().trim().max(400).optional(),
});

const SkillsUpdateSchema = z.object({
  skills: z.record(z.string().min(1).max(40), z.number().min(0).max(100)),
});

const AssessmentSubmitSchema = z.object({
  category: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(120),
  durationSeconds: z.number().int().min(1).max(14400),
  answers: z.array(
    z.object({
      questionId: z.string().trim().min(1).max(60),
      selectedIndex: z.number().int().min(0).max(6),
    })
  ).min(1).max(50),
});

const JobRoleSchema = z.object({
  id: z.string().trim().min(2).max(60).optional(),
  title: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(5).max(300),
  medianSalaryRange: z.string().trim().min(2).max(60),
  demandLevel: z.enum(['Very High', 'High', 'Steady']),
  requirements: z
    .array(
      z.object({
        skillKey: z.string().trim().min(1).max(40),
        skillName: z.string().trim().min(1).max(60),
        requiredScore: z.number().int().min(10).max(100),
        weight: z.number().min(0.2).max(3),
      })
    )
    .min(1)
    .max(12),
});

async function startServer() {
  await initializeDatabase();
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  // Public health & capability status
  app.get('/api/meta', async (_req, res) => {
    const [javaOnline, adminClaimed] = await Promise.all([
      probeJavaDsaEngine(),
      store.isAdminClaimed(),
    ]);
    res.json({
      databaseMode: getDatabaseMode(),
      javaDsaOnline: javaOnline,
      adminClaimed,
    });
  });

  // Public read-only catalog for landing page interactive preview
  app.get('/api/public/catalog', async (_req, res) => {
    try {
      const [skills, jobRoles] = await Promise.all([
        store.listSkills(),
        store.listJobRoles(),
      ]);
      res.json({ skills, jobRoles });
    } catch {
      res.status(500).json({ error: 'Unable to load catalog.' });
    }
  });

  // Auth: Register (always student role — never trusts client role input)
  app.post('/api/auth/register', async (req, res) => {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required fields (password minimum 8 characters).' });
      return;
    }
    const { name, email, password, department, graduationYear, targetRoleId } = parsed.data;
    const existing = await store.findUserByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const created = await store.createUser({
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'student',
      department,
      graduationYear,
      targetRoleId,
    });
    const token = signToken({
      userId: created.id,
      email: created.email,
      role: created.role,
      name: created.name,
    });
    res.status(201).json({ token, user: sanitizePublicUser(created) });
  });

  // Auth: Sign in
  app.post('/api/auth/login', async (req, res) => {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Enter a valid email address and password.' });
      return;
    }
    const user = await store.findUserByEmail(parsed.data.email);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });
    res.json({ token, user: sanitizePublicUser(user) });
  });

  // Auth: Demo Student Sign-In (sandbox non-privileged account only)
  app.post('/api/auth/demo-student', async (_req, res) => {
    const demo = await store.findUserByEmail('sachin@skillsync.ai');
    if (!demo) {
      res.status(404).json({ error: 'Demo student account not available.' });
      return;
    }
    const token = signToken({
      userId: demo.id,
      email: demo.email,
      role: demo.role,
      name: demo.name,
    });
    res.json({ token, user: sanitizePublicUser(demo) });
  });

  // Auth: One-time Admin Setup / Claim (locks permanently once claimed or env var set)
  app.post('/api/auth/claim-admin', async (req, res) => {
    const alreadyClaimed = await store.isAdminClaimed();
    if (alreadyClaimed) {
      res.status(403).json({ error: 'Administrator account is already configured. Please sign in.' });
      return;
    }
    const parsed = AdminClaimSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Enter a name, valid email, and password (minimum 8 characters).' });
      return;
    }
    const existingEmail = await store.findUserByEmail(parsed.data.email);
    if (existingEmail) {
      res.status(409).json({ error: 'That email is already registered. Choose another email for the administrator account.' });
      return;
    }
    const admin = await store.createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      role: 'admin',
      department: 'Administration',
      avatarUrl: '/src/assets/images/avatar_admin_1798000272774.jpg',
    });
    const token = signToken({
      userId: admin.id,
      email: admin.email,
      role: 'admin',
      name: admin.name,
    });
    res.status(201).json({ token, user: sanitizePublicUser(admin) });
  });

  // Authenticated current user
  app.get('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res) => {
    const user = await store.findUserById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ user: sanitizePublicUser(user) });
  });

  // Complete student workspace bundle
  app.get('/api/student/workspace', requireAuth, async (req: AuthenticatedRequest, res) => {
    const user = await store.findUserById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }
    const [skills, jobRoles, assessments] = await Promise.all([
      store.listSkills(),
      store.listJobRoles(),
      store.listAssessments(user.id),
    ]);
    const targetRole = jobRoles.find((r) => r.id === user.targetRoleId) ?? jobRoles[0];
    const jobMatches = calculateJobMatches(user.skills, jobRoles);
    const skillGaps = targetRole ? prioritizeSkillGaps(user.skills, targetRole, skills) : [];
    const roadmap = buildLearningRoadmapDAG(skills, user.skills);

    res.json({
      user: sanitizePublicUser(user),
      skillCatalog: skills,
      jobRoles,
      assessments,
      jobMatches,
      skillGaps,
      roadmap,
      targetRoleId: targetRole?.id ?? '',
    });
  });

  // Update profile
  app.patch('/api/student/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = ProfileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please check your profile inputs.' });
      return;
    }
    const updated = await store.updateUser(req.user!.userId, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    res.json({ user: sanitizePublicUser(updated) });
  });

  // Update student skills & recalculate readiness
  app.put('/api/student/skills', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = SkillsUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid skill values. Scores must be between 0 and 100.' });
      return;
    }
    const user = await store.findUserById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const nextSkills: Record<string, number> = { ...user.skills };
    for (const [k, v] of Object.entries(parsed.data.skills)) {
      const cleanKey = sanitizeString(k, 40).toLowerCase();
      if (cleanKey && !cleanKey.startsWith('$')) {
        nextSkills[cleanKey] = clampScore(v);
      }
    }
    const nextReadiness = calculateOverallReadiness(nextSkills);
    const updated = await store.updateUser(user.id, {
      previousReadinessScore: user.readinessScore,
      readinessScore: nextReadiness,
      skills: nextSkills,
    });
    res.json({ user: updated ? sanitizePublicUser(updated) : null });
  });

  // Skill Gap Analysis for a specific role (Priority Queue)
  app.get('/api/student/gaps', requireAuth, async (req: AuthenticatedRequest, res) => {
    const user = await store.findUserById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const [skills, jobRoles] = await Promise.all([store.listSkills(), store.listJobRoles()]);
    const requestedRoleId = sanitizeString(req.query.roleId, 60) || user.targetRoleId;
    const role = jobRoles.find((r) => r.id === requestedRoleId) ?? jobRoles[0];
    const gaps = role ? prioritizeSkillGaps(user.skills, role, skills) : [];
    res.json({ role, gaps });
  });

  // What-If Career Simulator endpoint (real server computation)
  app.post('/api/student/simulate', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = SkillsUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid simulation parameters.' });
      return;
    }
    const user = await store.findUserById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const simulatedSkills: Record<string, number> = { ...user.skills };
    for (const [k, v] of Object.entries(parsed.data.skills)) {
      const cleanKey = sanitizeString(k, 40).toLowerCase();
      if (cleanKey && !cleanKey.startsWith('$')) {
        simulatedSkills[cleanKey] = clampScore(v);
      }
    }
    const jobRoles = await store.listJobRoles();
    const currentReadiness = user.readinessScore;
    const projectedReadiness = calculateOverallReadiness(simulatedSkills);
    const currentMatches = calculateJobMatches(user.skills, jobRoles);
    const projectedMatches = calculateJobMatches(simulatedSkills, jobRoles);

    res.json({
      currentReadiness,
      projectedReadiness,
      delta: Math.round((projectedReadiness - currentReadiness) * 10) / 10,
      currentMatches,
      projectedMatches,
    });
  });

  // Assessment questions (without leaking correctIndex)
  app.get('/api/assessments/questions', requireAuth, (req, res) => {
    const category = sanitizeString(req.query.category, 80);
    const filtered = category && category !== 'All'
      ? ASSESSMENT_QUESTIONS.filter((q) => q.category.toLowerCase() === category.toLowerCase())
      : ASSESSMENT_QUESTIONS;
    const safe = filtered.map(({ correctIndex: _hidden, explanation: _exp, ...rest }) => rest);
    res.json({ questions: safe });
  });

  // Binary Search threshold query over student assessments
  app.get('/api/assessments/search', requireAuth, async (req: AuthenticatedRequest, res) => {
    const minScore = Number(req.query.minScore ?? 0);
    const clampedMin = Number.isFinite(minScore) ? Math.max(0, Math.min(100, minScore)) : 0;
    const records = await store.listAssessments(req.user!.userId);
    const matches = binarySearchAssessmentsAtOrAbove(records, clampedMin);
    res.json({ minScore: clampedMin, results: matches, algorithm: 'BinarySearch O(log n)' });
  });

  // Submit assessment, score server-side, update student skill & readiness
  app.post('/api/assessments/submit', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = AssessmentSubmitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid assessment submission.' });
      return;
    }
    const user = await store.findUserById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    const qById = new Map(ASSESSMENT_QUESTIONS.map((q) => [q.id, q]));
    let correctCount = 0;
    const perSkillTotals = new Map<string, { right: number; total: number }>();

    for (const ans of parsed.data.answers) {
      const q = qById.get(ans.questionId);
      if (!q) continue;
      const bucket = perSkillTotals.get(q.skillKey) ?? { right: 0, total: 0 };
      bucket.total += 1;
      if (ans.selectedIndex === q.correctIndex) {
        correctCount += 1;
        bucket.right += 1;
      }
      perSkillTotals.set(q.skillKey, bucket);
    }

    const totalQuestions = Math.max(1, parsed.data.answers.length);
    const score = Math.round((correctCount / totalQuestions) * 100);
    const skillBreakdown: Record<string, number> = {};
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const nextSteps: string[] = [];
    const nextSkills = { ...user.skills };

    const catalog = await store.listSkills();
    const skillNameMap = new Map(catalog.map((s) => [s.key, s.name]));

    perSkillTotals.forEach((stats, skillKey) => {
      const pct = Math.round((stats.right / stats.total) * 100);
      skillBreakdown[skillKey] = pct;
      const label = skillNameMap.get(skillKey) ?? skillKey;
      // Blend assessment score smoothly into stored student skill proficiency
      const current = nextSkills[skillKey] ?? 50;
      nextSkills[skillKey] = clampScore(current * 0.55 + pct * 0.45);
      if (pct >= 70) {
        strengths.push(`${label} (${pct}% accuracy)`);
      } else {
        weaknesses.push(`${label} (${pct}% accuracy)`);
        nextSteps.push(`Review core ${label} concepts and complete one focused practice set.`);
      }
    });

    if (nextSteps.length === 0) {
      nextSteps.push('Progress to the next unlocked module in your Learning Roadmap.');
    }

    const saved = await store.addAssessment({
      studentId: user.id,
      category: parsed.data.category,
      title: parsed.data.title,
      score,
      totalQuestions,
      correctCount,
      durationSeconds: parsed.data.durationSeconds,
      skillBreakdown,
      strengths,
      weaknesses,
      nextSteps,
      completedAt: new Date().toISOString(),
    });

    const todayIso = new Date().toISOString().slice(0, 10);
    const nextLog = [...user.activityLog];
    const lastIdx = nextLog.findIndex((d) => d.date === todayIso);
    const minutesAdded = Math.max(5, Math.round(parsed.data.durationSeconds / 60));
    if (lastIdx >= 0) {
      nextLog[lastIdx] = {
        ...nextLog[lastIdx],
        minutes: nextLog[lastIdx].minutes + minutesAdded,
        sessions: nextLog[lastIdx].sessions + 1,
      };
    } else {
      nextLog.push({ date: todayIso, minutes: minutesAdded, sessions: 1 });
    }

    const nextReadiness = calculateOverallReadiness(nextSkills);
    const updatedUser = await store.updateUser(user.id, {
      skills: nextSkills,
      previousReadinessScore: user.readinessScore,
      readinessScore: nextReadiness,
      activityLog: nextLog.slice(-84),
    });

    res.status(201).json({
      assessment: saved,
      user: updatedUser ? sanitizePublicUser(updatedUser) : null,
    });
  });

  // ===== ADMIN ENDPOINTS (Strict RBAC) =====

  app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
    const [users, skills, jobRoles, assessments] = await Promise.all([
      store.listUsers(),
      store.listSkills(),
      store.listJobRoles(),
      store.listAssessments(),
    ]);

    const students = users.filter((u) => u.role === 'student');
    const rankedCandidates = rankCandidatesMergeSort(students, skills);

    const deptMap = new Map<string, { sum: number; count: number }>();
    for (const s of students) {
      const bucket = deptMap.get(s.department) ?? { sum: 0, count: 0 };
      bucket.sum += s.readinessScore;
      bucket.count += 1;
      deptMap.set(s.department, bucket);
    }

    const departmentBreakdown = Array.from(deptMap.entries()).map(([department, d]) => ({
      department,
      students: d.count,
      averageReadiness: Math.round((d.sum / d.count) * 10) / 10,
    }));

    const averageReadiness =
      students.length === 0
        ? 0
        : Math.round((students.reduce((acc, s) => acc + s.readinessScore, 0) / students.length) * 10) / 10;

    const stats: AdminOverviewStats = {
      totalStudents: students.length,
      averageReadiness,
      totalAssessments: assessments.length,
      totalJobRoles: jobRoles.length,
      departmentBreakdown,
      rankedCandidates,
    };

    res.json({ stats, jobRoles, skillCatalog: skills, recentAssessments: assessments.slice(0, 12) });
  });

  app.post('/api/admin/roles', requireAuth, requireAdmin, async (req, res) => {
    const parsed = JobRoleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all role fields and add at least one skill requirement.' });
      return;
    }
    const role: JobRole = {
      id: parsed.data.id || `role-${parsed.data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}-${Date.now().toString(36)}`,
      title: parsed.data.title,
      category: parsed.data.category,
      summary: parsed.data.summary,
      medianSalaryRange: parsed.data.medianSalaryRange,
      demandLevel: parsed.data.demandLevel,
      requirements: parsed.data.requirements,
    };
    const saved = await store.upsertJobRole(role);
    res.status(201).json({ role: saved });
  });

  app.put('/api/admin/roles/:roleId', requireAuth, requireAdmin, async (req, res) => {
    const roleId = sanitizeString(req.params.roleId, 64);
    const parsed = JobRoleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid role definition.' });
      return;
    }
    const role: JobRole = {
      id: roleId,
      title: parsed.data.title,
      category: parsed.data.category,
      summary: parsed.data.summary,
      medianSalaryRange: parsed.data.medianSalaryRange,
      demandLevel: parsed.data.demandLevel,
      requirements: parsed.data.requirements,
    };
    const saved = await store.upsertJobRole(role);
    res.json({ role: saved });
  });

  app.delete('/api/admin/roles/:roleId', requireAuth, requireAdmin, async (req, res) => {
    const roleId = sanitizeString(req.params.roleId, 64);
    const deleted = await store.deleteJobRole(roleId);
    if (!deleted) {
      res.status(404).json({ error: 'Job role not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.delete('/api/admin/students/:studentId', requireAuth, requireAdmin, async (req, res) => {
    const studentId = sanitizeString(req.params.studentId, 64);
    const deleted = await store.deleteStudent(studentId);
    if (!deleted) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Frontend middleware (Vite in dev, static dist/ in production)
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillSync AI running at http://localhost:${PORT} (DB: ${getDatabaseMode()})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SkillSync AI server:', err);
  process.exit(1);
});
