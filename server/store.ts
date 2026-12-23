import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import mongoose from 'mongoose';
import type {
  AssessmentRecord,
  JobRole,
  SkillDefinition,
  StudentPublic,
  UserRole,
} from '../shared/types.ts';
import { hashPassword } from './auth.ts';
import { calculateOverallReadiness } from './dsaEngine.ts';
import {
  AssessmentModel,
  JobRoleModel,
  SkillModel,
  StudentModel,
} from './models.ts';
import {
  generateActivityLog,
  SEED_JOB_ROLES,
  SEED_SKILLS,
} from './seedData.ts';

interface StoredUser extends StudentPublic {
  passwordHash: string;
}

interface LocalStoreSchema {
  users: StoredUser[];
  skills: SkillDefinition[];
  jobRoles: JobRole[];
  assessments: AssessmentRecord[];
  adminClaimed: boolean;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'skillsync-store.json');

let usingMongo = false;
let memoryStore: LocalStoreSchema | null = null;

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

export function sanitizePublicUser(user: StoredUser): StudentPublic {
  const { passwordHash: _ignored, ...pub } = user;
  return pub;
}

function buildSeedStore(): LocalStoreSchema {
  const sachinSkills: Record<string, number> = {
    java: 85,
    javascript: 82,
    htmlcss: 84,
    dsa: 55,
    react: 70,
    nodejs: 50,
    mongodb: 45,
    aptitude: 76,
    communication: 78,
    systemdesign: 42,
    fullstack: 48,
  };

  const peerTemplates: Array<{
    name: string;
    email: string;
    department: string;
    graduationYear: number;
    targetRoleId: string;
    skills: Record<string, number>;
    prevDelta: number;
    seed: number;
  }> = [
    {
      name: 'Ananya Nair',
      email: 'ananya.nair@skillsync.ai',
      department: 'Computer Science',
      graduationYear: 2026,
      targetRoleId: 'role-swe',
      prevDelta: -4.2,
      seed: 2,
      skills: {
        java: 88, javascript: 84, htmlcss: 82, dsa: 86, react: 78,
        nodejs: 76, mongodb: 72, aptitude: 84, communication: 85, systemdesign: 72, fullstack: 74,
      },
    },
    {
      name: 'Rohan Kulkarni',
      email: 'rohan.k@skillsync.ai',
      department: 'Information Technology',
      graduationYear: 2026,
      targetRoleId: 'role-backend',
      prevDelta: -3.1,
      seed: 3,
      skills: {
        java: 90, javascript: 74, htmlcss: 68, dsa: 78, react: 60,
        nodejs: 82, mongodb: 80, aptitude: 79, communication: 74, systemdesign: 70, fullstack: 64,
      },
    },
    {
      name: 'Meera Iyer',
      email: 'meera.iyer@skillsync.ai',
      department: 'Computer Science',
      graduationYear: 2025,
      targetRoleId: 'role-fullstack',
      prevDelta: -5.4,
      seed: 4,
      skills: {
        java: 76, javascript: 91, htmlcss: 90, dsa: 72, react: 89,
        nodejs: 80, mongodb: 76, aptitude: 74, communication: 88, systemdesign: 66, fullstack: 82,
      },
    },
    {
      name: 'Vikram Deshmukh',
      email: 'vikram.d@skillsync.ai',
      department: 'Data Science',
      graduationYear: 2026,
      targetRoleId: 'role-data',
      prevDelta: -2.3,
      seed: 5,
      skills: {
        java: 70, javascript: 68, htmlcss: 62, dsa: 66, react: 58,
        nodejs: 54, mongodb: 84, aptitude: 89, communication: 81, systemdesign: 56, fullstack: 52,
      },
    },
    {
      name: 'Priya Verma',
      email: 'priya.v@skillsync.ai',
      department: 'Electronics & CS',
      graduationYear: 2027,
      targetRoleId: 'role-java',
      prevDelta: -1.8,
      seed: 6,
      skills: {
        java: 82, javascript: 64, htmlcss: 60, dsa: 68, react: 55,
        nodejs: 52, mongodb: 58, aptitude: 80, communication: 76, systemdesign: 48, fullstack: 44,
      },
    },
    {
      name: 'Arjun Menon',
      email: 'arjun.m@skillsync.ai',
      department: 'Information Technology',
      graduationYear: 2025,
      targetRoleId: 'role-frontend',
      prevDelta: -3.7,
      seed: 7,
      skills: {
        java: 68, javascript: 87, htmlcss: 92, dsa: 64, react: 86,
        nodejs: 70, mongodb: 62, aptitude: 75, communication: 84, systemdesign: 58, fullstack: 72,
      },
    },
  ];

  const sachinReadiness = calculateOverallReadiness(sachinSkills);
  const sachin: StoredUser = {
    id: 'student-sachin',
    name: 'Sachin Rao',
    email: 'sachin@skillsync.ai',
    // Demo student password is verified via server-side scrypt hash; demo login endpoint handles sandbox access
    passwordHash: hashPassword('SkillSyncDemo2026!'),
    role: 'student',
    department: 'Computer Science',
    graduationYear: 2026,
    targetRoleId: 'role-fullstack',
    avatarUrl: '/src/assets/images/avatar_sachin_1798000271598.jpg',
    bio: 'Final-year Computer Science student focused on building scalable full-stack products and sharpening algorithmic depth.',
    readinessScore: sachinReadiness,
    previousReadinessScore: Math.round((sachinReadiness - 5.2) * 10) / 10,
    skills: sachinSkills,
    activityLog: generateActivityLog(1),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
  };

  const peers: StoredUser[] = peerTemplates.map((p, idx) => {
    const score = calculateOverallReadiness(p.skills);
    return {
      id: `student-peer-${idx + 1}`,
      name: p.name,
      email: p.email,
      passwordHash: hashPassword(crypto.randomBytes(18).toString('hex')),
      role: 'student' as UserRole,
      department: p.department,
      graduationYear: p.graduationYear,
      targetRoleId: p.targetRoleId,
      avatarUrl: '',
      bio: `${p.department} undergraduate preparing for engineering roles.`,
      readinessScore: score,
      previousReadinessScore: Math.max(0, Math.round((score + p.prevDelta) * 10) / 10),
      skills: p.skills,
      activityLog: generateActivityLog(p.seed),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * (45 - idx * 4)).toISOString(),
    };
  });

  const now = Date.now();
  const assessments: AssessmentRecord[] = [
    {
      id: 'asmt-1',
      studentId: 'student-sachin',
      category: 'Programming',
      title: 'Java Core & Concurrency Benchmark',
      score: 86,
      totalQuestions: 10,
      correctCount: 9,
      durationSeconds: 740,
      skillBreakdown: { java: 86 },
      strengths: ['Collections & HashMap internals', 'Exception hierarchy clarity'],
      weaknesses: ['Volatile memory barrier nuances'],
      nextSteps: ['Complete Concurrency & Executor Service Lab'],
      completedAt: new Date(now - 1000 * 60 * 60 * 24 * 3).toISOString(),
    },
    {
      id: 'asmt-2',
      studentId: 'student-sachin',
      category: 'Data Structures and Algorithms',
      title: 'Graphs, Heaps & Binary Search Check',
      score: 58,
      totalQuestions: 12,
      correctCount: 7,
      durationSeconds: 1120,
      skillBreakdown: { dsa: 58 },
      strengths: ['Binary search loop invariants'],
      weaknesses: ['PriorityQueue comparators', 'DAG topological ordering'],
      nextSteps: ['Practice 12 medium Heap & Graph problems', 'Retake DSA benchmark in 7 days'],
      completedAt: new Date(now - 1000 * 60 * 60 * 24 * 8).toISOString(),
    },
    {
      id: 'asmt-3',
      studentId: 'student-sachin',
      category: 'Web Development',
      title: 'React Composition & Express Security',
      score: 72,
      totalQuestions: 10,
      correctCount: 7,
      durationSeconds: 685,
      skillBreakdown: { react: 74, nodejs: 56, javascript: 82 },
      strengths: ['React hook dependencies', 'Async event loop'],
      weaknesses: ['Server-side middleware authorization', 'API rate limiting'],
      nextSteps: ['Build an authenticated REST endpoint with Zod validation'],
      completedAt: new Date(now - 1000 * 60 * 60 * 24 * 14).toISOString(),
    },
    {
      id: 'asmt-4',
      studentId: 'student-sachin',
      category: 'Database Management',
      title: 'MongoDB Indexing & Aggregation',
      score: 48,
      totalQuestions: 8,
      correctCount: 4,
      durationSeconds: 610,
      skillBreakdown: { mongodb: 48 },
      strengths: ['Basic document queries'],
      weaknesses: ['Compound index ordering', '$group aggregation stages'],
      nextSteps: ['Complete Aggregation Pipeline Mastery lab'],
      completedAt: new Date(now - 1000 * 60 * 60 * 24 * 21).toISOString(),
    },
    {
      id: 'asmt-5',
      studentId: 'student-sachin',
      category: 'Aptitude',
      title: 'Quantitative & Analytical Sprint',
      score: 78,
      totalQuestions: 10,
      correctCount: 8,
      durationSeconds: 590,
      skillBreakdown: { aptitude: 78 },
      strengths: ['Ratio & throughput analysis'],
      weaknesses: ['Permutations under time pressure'],
      nextSteps: ['Run one 15-minute combinatorics drill twice weekly'],
      completedAt: new Date(now - 1000 * 60 * 60 * 24 * 27).toISOString(),
    },
  ];

  const users: StoredUser[] = [sachin, ...peers];

  // Optionally seed pre-configured admin when env vars are set
  const envAdminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const envAdminPassword = (process.env.ADMIN_PASSWORD || '').trim();
  let adminClaimed = false;

  if (envAdminEmail && envAdminPassword) {
    users.push({
      id: 'admin-configured',
      name: 'Career Director',
      email: envAdminEmail,
      passwordHash: hashPassword(envAdminPassword),
      role: 'admin',
      department: 'Administration',
      graduationYear: 2026,
      targetRoleId: 'role-swe',
      avatarUrl: '/src/assets/images/avatar_admin_1798000272774.jpg',
      bio: 'Platform administrator overseeing student readiness and industry skill benchmarks.',
      readinessScore: 100,
      previousReadinessScore: 100,
      skills: {},
      activityLog: [],
      createdAt: new Date().toISOString(),
    });
    adminClaimed = true;
  }

  return {
    users,
    skills: SEED_SKILLS,
    jobRoles: SEED_JOB_ROLES,
    assessments,
    adminClaimed,
  };
}

function loadLocalStore(): LocalStoreSchema {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as LocalStoreSchema;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.jobRoles)) {
        memoryStore = parsed;
        return memoryStore;
      }
    }
  } catch {
    // Fall back to fresh seed store if file is unreadable
  }
  memoryStore = buildSeedStore();
  saveLocalStore(memoryStore);
  return memoryStore;
}

function saveLocalStore(store: LocalStoreSchema): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch {
    // Keep operating from memory store if disk write is restricted
  }
}

export async function initializeDatabase(): Promise<{ mode: 'mongodb' | 'local-document-store' }> {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 3500 });
      usingMongo = true;
      await seedMongoIfEmpty();
      console.log('Connected to MongoDB via Mongoose');
      return { mode: 'mongodb' };
    } catch (err) {
      console.warn('MongoDB unavailable; falling back to local document store:', (err as Error).message);
      usingMongo = false;
    }
  }
  loadLocalStore();
  return { mode: 'local-document-store' };
}

async function seedMongoIfEmpty(): Promise<void> {
  const skillCount = await SkillModel.countDocuments();
  if (skillCount === 0) {
    await SkillModel.insertMany(SEED_SKILLS);
  }
  const roleCount = await JobRoleModel.countDocuments();
  if (roleCount === 0) {
    await JobRoleModel.insertMany(
      SEED_JOB_ROLES.map((r) => ({
        roleId: r.id,
        title: r.title,
        category: r.category,
        summary: r.summary,
        medianSalaryRange: r.medianSalaryRange,
        demandLevel: r.demandLevel,
        requirements: r.requirements,
      }))
    );
  }
  const userCount = await StudentModel.countDocuments();
  if (userCount === 0) {
    const seed = buildSeedStore();
    for (const u of seed.users) {
      const created = await StudentModel.create({
        name: u.name,
        email: u.email,
        passwordHash: u.passwordHash,
        role: u.role,
        department: u.department,
        graduationYear: u.graduationYear,
        targetRoleId: u.targetRoleId,
        avatarUrl: u.avatarUrl,
        bio: u.bio,
        readinessScore: u.readinessScore,
        previousReadinessScore: u.previousReadinessScore,
        skills: u.skills,
        activityLog: u.activityLog,
      });
      if (u.id === 'student-sachin') {
        await AssessmentModel.insertMany(
          seed.assessments.map((a) => ({
            ...a,
            studentId: created._id,
            completedAt: new Date(a.completedAt),
          }))
        );
      }
    }
  }
}

export function getDatabaseMode(): 'mongodb' | 'local-document-store' {
  return usingMongo ? 'mongodb' : 'local-document-store';
}

function mapMongoUser(doc: any): StoredUser {
  const skillsObj: Record<string, number> = {};
  if (doc.skills instanceof Map) {
    doc.skills.forEach((v: number, k: string) => {
      skillsObj[k] = v;
    });
  } else if (doc.skills && typeof doc.skills === 'object') {
    Object.assign(skillsObj, doc.skills);
  }
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    role: doc.role,
    department: doc.department,
    graduationYear: doc.graduationYear,
    targetRoleId: doc.targetRoleId,
    avatarUrl: doc.avatarUrl || '',
    bio: doc.bio || '',
    readinessScore: doc.readinessScore,
    previousReadinessScore: doc.previousReadinessScore,
    skills: skillsObj,
    activityLog: doc.activityLog || [],
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
  };
}

export const store = {
  async isAdminClaimed(): Promise<boolean> {
    if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0) {
      return true;
    }
    if (usingMongo) {
      const existing = await StudentModel.exists({ role: 'admin' });
      return Boolean(existing);
    }
    const db = loadLocalStore();
    return db.adminClaimed || db.users.some((u) => u.role === 'admin');
  },

  async findUserByEmail(email: string): Promise<StoredUser | null> {
    const normalized = email.trim().toLowerCase();
    if (usingMongo) {
      const doc = await StudentModel.findOne({ email: normalized }).lean();
      return doc ? mapMongoUser(doc) : null;
    }
    const db = loadLocalStore();
    return db.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
  },

  async findUserById(id: string): Promise<StoredUser | null> {
    if (usingMongo) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await StudentModel.findById(id).lean();
      return doc ? mapMongoUser(doc) : null;
    }
    const db = loadLocalStore();
    return db.users.find((u) => u.id === id) ?? null;
  },

  async listUsers(): Promise<StudentPublic[]> {
    if (usingMongo) {
      const docs = await StudentModel.find().lean();
      return docs.map((d) => sanitizePublicUser(mapMongoUser(d)));
    }
    return loadLocalStore().users.map(sanitizePublicUser);
  },

  async createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    department?: string;
    graduationYear?: number;
    targetRoleId?: string;
    avatarUrl?: string;
  }): Promise<StoredUser> {
    const starterSkills: Record<string, number> =
      input.role === 'admin'
        ? {}
        : {
            java: 62,
            javascript: 64,
            htmlcss: 68,
            dsa: 48,
            react: 58,
            nodejs: 45,
            mongodb: 42,
            aptitude: 70,
            communication: 72,
            systemdesign: 35,
            fullstack: 40,
          };
    const readiness = input.role === 'admin' ? 100 : calculateOverallReadiness(starterSkills);

    if (usingMongo) {
      const doc = await StudentModel.create({
        name: input.name,
        email: input.email.toLowerCase(),
        passwordHash: input.passwordHash,
        role: input.role,
        department: input.department || 'Computer Science',
        graduationYear: input.graduationYear || 2026,
        targetRoleId: input.targetRoleId || 'role-fullstack',
        avatarUrl: input.avatarUrl || '',
        bio: '',
        readinessScore: readiness,
        previousReadinessScore: Math.max(0, Math.round((readiness - 3.0) * 10) / 10),
        skills: starterSkills,
        activityLog: input.role === 'admin' ? [] : generateActivityLog(Math.floor(Math.random() * 20) + 10),
      });
      return mapMongoUser(doc.toObject());
    }

    const db = loadLocalStore();
    const user: StoredUser = {
      id: createId(input.role === 'admin' ? 'admin' : 'student'),
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      role: input.role,
      department: input.department || 'Computer Science',
      graduationYear: input.graduationYear || 2026,
      targetRoleId: input.targetRoleId || 'role-fullstack',
      avatarUrl: input.avatarUrl || '',
      bio: '',
      readinessScore: readiness,
      previousReadinessScore: Math.max(0, Math.round((readiness - 3.0) * 10) / 10),
      skills: starterSkills,
      activityLog: input.role === 'admin' ? [] : generateActivityLog(Math.floor(Math.random() * 20) + 10),
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    if (input.role === 'admin') {
      db.adminClaimed = true;
    }
    saveLocalStore(db);
    return user;
  },

  async updateUser(
    id: string,
    patch: Partial<Pick<StoredUser, 'name' | 'department' | 'graduationYear' | 'targetRoleId' | 'bio' | 'skills' | 'readinessScore' | 'previousReadinessScore' | 'activityLog'>>
  ): Promise<StoredUser | null> {
    if (usingMongo) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await StudentModel.findByIdAndUpdate(id, { $set: patch }, { new: true }).lean();
      return doc ? mapMongoUser(doc) : null;
    }
    const db = loadLocalStore();
    const idx = db.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...patch };
    saveLocalStore(db);
    return db.users[idx];
  },

  async deleteStudent(id: string): Promise<boolean> {
    if (usingMongo) {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await StudentModel.deleteOne({ _id: id, role: 'student' });
      return (res.deletedCount ?? 0) > 0;
    }
    const db = loadLocalStore();
    const before = db.users.length;
    db.users = db.users.filter((u) => !(u.id === id && u.role === 'student'));
    if (db.users.length !== before) {
      db.assessments = db.assessments.filter((a) => a.studentId !== id);
      saveLocalStore(db);
      return true;
    }
    return false;
  },

  async listSkills(): Promise<SkillDefinition[]> {
    if (usingMongo) {
      const docs = await SkillModel.find().lean();
      return docs.map((d: any) => ({
        id: String(d._id),
        key: d.key,
        name: d.name,
        category: d.category,
        description: d.description,
        masteryThreshold: d.masteryThreshold,
        prerequisites: d.prerequisites || [],
        estimatedHours: d.estimatedHours || 12,
        resources: d.resources || [],
      }));
    }
    return loadLocalStore().skills;
  },

  async listJobRoles(): Promise<JobRole[]> {
    if (usingMongo) {
      const docs = await JobRoleModel.find().lean();
      return docs.map((d: any) => ({
        id: d.roleId,
        title: d.title,
        category: d.category,
        summary: d.summary,
        medianSalaryRange: d.medianSalaryRange,
        demandLevel: d.demandLevel,
        requirements: d.requirements || [],
      }));
    }
    return loadLocalStore().jobRoles;
  },

  async upsertJobRole(role: JobRole): Promise<JobRole> {
    if (usingMongo) {
      await JobRoleModel.findOneAndUpdate(
        { roleId: role.id },
        {
          $set: {
            roleId: role.id,
            title: role.title,
            category: role.category,
            summary: role.summary,
            medianSalaryRange: role.medianSalaryRange,
            demandLevel: role.demandLevel,
            requirements: role.requirements,
          },
        },
        { upsert: true, new: true }
      );
      return role;
    }
    const db = loadLocalStore();
    const idx = db.jobRoles.findIndex((r) => r.id === role.id);
    if (idx >= 0) {
      db.jobRoles[idx] = role;
    } else {
      db.jobRoles.push(role);
    }
    saveLocalStore(db);
    return role;
  },

  async deleteJobRole(roleId: string): Promise<boolean> {
    if (usingMongo) {
      const res = await JobRoleModel.deleteOne({ roleId });
      return (res.deletedCount ?? 0) > 0;
    }
    const db = loadLocalStore();
    const before = db.jobRoles.length;
    db.jobRoles = db.jobRoles.filter((r) => r.id !== roleId);
    if (db.jobRoles.length !== before) {
      saveLocalStore(db);
      return true;
    }
    return false;
  },

  async listAssessments(studentId?: string): Promise<AssessmentRecord[]> {
    if (usingMongo) {
      const filter = studentId && mongoose.isValidObjectId(studentId) ? { studentId } : {};
      const docs = await AssessmentModel.find(filter).sort({ completedAt: -1 }).lean();
      return docs.map((d: any) => {
        const bd: Record<string, number> = {};
        if (d.skillBreakdown instanceof Map) {
          d.skillBreakdown.forEach((v: number, k: string) => {
            bd[k] = v;
          });
        } else if (d.skillBreakdown && typeof d.skillBreakdown === 'object') {
          Object.assign(bd, d.skillBreakdown);
        }
        return {
          id: String(d._id),
          studentId: String(d.studentId),
          category: d.category,
          title: d.title,
          score: d.score,
          totalQuestions: d.totalQuestions,
          correctCount: d.correctCount,
          durationSeconds: d.durationSeconds,
          skillBreakdown: bd,
          strengths: d.strengths || [],
          weaknesses: d.weaknesses || [],
          nextSteps: d.nextSteps || [],
          completedAt: new Date(d.completedAt).toISOString(),
        };
      });
    }
    const all = loadLocalStore().assessments;
    const filtered = studentId ? all.filter((a) => a.studentId === studentId) : all;
    return [...filtered].sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  },

  async addAssessment(record: Omit<AssessmentRecord, 'id'>): Promise<AssessmentRecord> {
    if (usingMongo) {
      const doc = await AssessmentModel.create({
        ...record,
        completedAt: new Date(record.completedAt),
      });
      return { ...record, id: String(doc._id) };
    }
    const db = loadLocalStore();
    const created: AssessmentRecord = { ...record, id: createId('asmt') };
    db.assessments.unshift(created);
    saveLocalStore(db);
    return created;
  },
};
