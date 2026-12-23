import type {
  AdminOverviewStats,
  AssessmentQuestion,
  AssessmentRecord,
  JobMatchResult,
  JobRole,
  RoadmapNodeResult,
  SkillDefinition,
  SkillGapItem,
  StudentPublic,
} from '../../shared/types.ts';

// Keep auth bearer token strictly in module/React memory (never localStorage/sessionStorage)
let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }
  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data as T;
}

export interface WorkspacePayload {
  user: StudentPublic;
  skillCatalog: SkillDefinition[];
  jobRoles: JobRole[];
  assessments: AssessmentRecord[];
  jobMatches: JobMatchResult[];
  skillGaps: SkillGapItem[];
  roadmap: RoadmapNodeResult[];
  targetRoleId: string;
}

export interface SimulationPayload {
  currentReadiness: number;
  projectedReadiness: number;
  delta: number;
  currentMatches: JobMatchResult[];
  projectedMatches: JobMatchResult[];
}

export const api = {
  getMeta: () =>
    request<{ databaseMode: string; javaDsaOnline: boolean; adminClaimed: boolean }>('/api/meta'),

  getPublicCatalog: () =>
    request<{ skills: SkillDefinition[]; jobRoles: JobRole[] }>('/api/public/catalog'),

  login: (email: string, password: string) =>
    request<{ token: string; user: StudentPublic }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: {
    name: string;
    email: string;
    password: string;
    department?: string;
    graduationYear?: number;
    targetRoleId?: string;
  }) =>
    request<{ token: string; user: StudentPublic }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  demoStudentLogin: () =>
    request<{ token: string; user: StudentPublic }>('/api/auth/demo-student', {
      method: 'POST',
    }),

  claimAdmin: (payload: { name: string; email: string; password: string }) =>
    request<{ token: string; user: StudentPublic }>('/api/auth/claim-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getWorkspace: () => request<WorkspacePayload>('/api/student/workspace'),

  updateProfile: (patch: {
    name?: string;
    department?: string;
    graduationYear?: number;
    targetRoleId?: string;
    bio?: string;
  }) =>
    request<{ user: StudentPublic }>('/api/student/profile', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  updateSkills: (skills: Record<string, number>) =>
    request<{ user: StudentPublic }>('/api/student/skills', {
      method: 'PUT',
      body: JSON.stringify({ skills }),
    }),

  getGapsForRole: (roleId: string) =>
    request<{ role: JobRole; gaps: SkillGapItem[] }>(`/api/student/gaps?roleId=${encodeURIComponent(roleId)}`),

  simulate: (skills: Record<string, number>) =>
    request<SimulationPayload>('/api/student/simulate', {
      method: 'POST',
      body: JSON.stringify({ skills }),
    }),

  getQuestions: (category: string) =>
    request<{ questions: Omit<AssessmentQuestion, 'correctIndex' | 'explanation'>[] }>(
      `/api/assessments/questions?category=${encodeURIComponent(category)}`
    ),

  searchAssessments: (minScore: number) =>
    request<{ minScore: number; results: AssessmentRecord[]; algorithm: string }>(
      `/api/assessments/search?minScore=${encodeURIComponent(String(minScore))}`
    ),

  submitAssessment: (payload: {
    category: string;
    title: string;
    durationSeconds: number;
    answers: { questionId: string; selectedIndex: number }[];
  }) =>
    request<{ assessment: AssessmentRecord; user: StudentPublic }>('/api/assessments/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminOverview: () =>
    request<{
      stats: AdminOverviewStats;
      jobRoles: JobRole[];
      skillCatalog: SkillDefinition[];
      recentAssessments: AssessmentRecord[];
    }>('/api/admin/overview'),

  createJobRole: (role: Omit<JobRole, 'id'>) =>
    request<{ role: JobRole }>('/api/admin/roles', {
      method: 'POST',
      body: JSON.stringify(role),
    }),

  updateJobRole: (roleId: string, role: Omit<JobRole, 'id'>) =>
    request<{ role: JobRole }>(`/api/admin/roles/${encodeURIComponent(roleId)}`, {
      method: 'PUT',
      body: JSON.stringify(role),
    }),

  deleteJobRole: (roleId: string) =>
    request<{ ok: boolean }>(`/api/admin/roles/${encodeURIComponent(roleId)}`, {
      method: 'DELETE',
    }),

  deleteStudent: (studentId: string) =>
    request<{ ok: boolean }>(`/api/admin/students/${encodeURIComponent(studentId)}`, {
      method: 'DELETE',
    }),
};
