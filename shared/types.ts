export type UserRole = 'student' | 'admin';

export interface SkillScoreEntry {
  skillKey: string;
  score: number;
  updatedAt: string;
}

export interface ActivityDay {
  date: string;
  minutes: number;
  sessions: number;
}

export interface StudentPublic {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  graduationYear: number;
  targetRoleId: string;
  avatarUrl: string;
  bio: string;
  readinessScore: number;
  previousReadinessScore: number;
  skills: Record<string, number>;
  activityLog: ActivityDay[];
  createdAt: string;
}

export interface SkillDefinition {
  id: string;
  key: string;
  name: string;
  category: 'Programming' | 'DSA' | 'Database' | 'Web' | 'Aptitude' | 'Systems';
  description: string;
  masteryThreshold: number;
  prerequisites: string[];
  estimatedHours: number;
  resources: { title: string; type: string; duration: string }[];
}

export interface JobSkillRequirement {
  skillKey: string;
  skillName: string;
  requiredScore: number;
  weight: number;
}

export interface JobRole {
  id: string;
  title: string;
  category: string;
  summary: string;
  medianSalaryRange: string;
  demandLevel: 'Very High' | 'High' | 'Steady';
  requirements: JobSkillRequirement[];
}

export interface AssessmentQuestion {
  id: string;
  category: string;
  skillKey: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AssessmentRecord {
  id: string;
  studentId: string;
  category: string;
  title: string;
  score: number;
  totalQuestions: number;
  correctCount: number;
  durationSeconds: number;
  skillBreakdown: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  nextSteps: string[];
  completedAt: string;
}

export interface SkillGapItem {
  skillKey: string;
  skillName: string;
  category: string;
  currentScore: number;
  requiredScore: number;
  gap: number;
  weight: number;
  priorityScore: number;
  priorityLevel: 'Critical' | 'High' | 'Moderate' | 'Low';
  recommendation: string;
}

export interface JobMatchResult {
  role: JobRole;
  compatibility: number;
  matchingSkills: { skillKey: string; skillName: string; currentScore: number; requiredScore: number }[];
  missingSkills: { skillKey: string; skillName: string; currentScore: number; requiredScore: number; gap: number }[];
  explanation: string;
  topRecommendations: string[];
}

export interface RoadmapNodeResult {
  id: string;
  key: string;
  label: string;
  category: string;
  order: number;
  status: 'completed' | 'in_progress' | 'recommended' | 'locked';
  currentScore: number;
  masteryThreshold: number;
  prerequisites: string[];
  estimatedHours: number;
  description: string;
  resources: { title: string; type: string; duration: string }[];
}

export interface CandidateRankEntry {
  rank: number;
  id: string;
  name: string;
  email: string;
  department: string;
  graduationYear: number;
  readinessScore: number;
  previousReadinessScore: number;
  topSkill: string;
  weakestSkill: string;
}

export interface AdminOverviewStats {
  totalStudents: number;
  averageReadiness: number;
  totalAssessments: number;
  totalJobRoles: number;
  departmentBreakdown: { department: string; students: number; averageReadiness: number }[];
  rankedCandidates: CandidateRankEntry[];
}
