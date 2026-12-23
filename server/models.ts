import mongoose, { Schema } from 'mongoose';

/**
 * Production Mongoose Schemas for all 7 SkillSync AI MongoDB collections:
 * 1. Students
 * 2. Skills
 * 3. JobRoles
 * 4. Assessments
 * 5. SkillGaps
 * 6. Recommendations
 * 7. LearningProgress
 */

const ActivityDaySchema = new Schema(
  {
    date: { type: String, required: true },
    minutes: { type: Number, required: true, min: 0 },
    sessions: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const StudentSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
    department: { type: String, default: 'Computer Science', trim: true, index: true },
    graduationYear: { type: Number, default: 2026 },
    targetRoleId: { type: String, default: 'role-fullstack' },
    avatarUrl: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 400 },
    readinessScore: { type: Number, default: 0, min: 0, max: 100, index: true },
    previousReadinessScore: { type: Number, default: 0, min: 0, max: 100 },
    skills: { type: Map, of: Number, default: () => new Map() },
    activityLog: { type: [ActivityDaySchema], default: [] },
  },
  { timestamps: true }
);

const SkillResourceSchema = new Schema(
  {
    title: { type: String, required: true },
    type: { type: String, required: true },
    duration: { type: String, required: true },
  },
  { _id: false }
);

const SkillSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Programming', 'DSA', 'Database', 'Web', 'Aptitude', 'Systems'],
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    masteryThreshold: { type: Number, default: 75, min: 10, max: 100 },
    prerequisites: { type: [String], default: [] },
    estimatedHours: { type: Number, default: 12 },
    resources: { type: [SkillResourceSchema], default: [] },
  },
  { timestamps: true }
);

const JobRequirementSchema = new Schema(
  {
    skillKey: { type: String, required: true, lowercase: true, trim: true },
    skillName: { type: String, required: true, trim: true },
    requiredScore: { type: Number, required: true, min: 1, max: 100 },
    weight: { type: Number, required: true, min: 0.1, max: 5 },
  },
  { _id: false }
);

const JobRoleSchema = new Schema(
  {
    roleId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    summary: { type: String, required: true },
    medianSalaryRange: { type: String, default: '$85K – $135K' },
    demandLevel: { type: String, enum: ['Very High', 'High', 'Steady'], default: 'High' },
    requirements: { type: [JobRequirementSchema], default: [] },
  },
  { timestamps: true }
);

const AssessmentSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    category: { type: String, required: true, index: true },
    title: { type: String, required: true },
    score: { type: Number, required: true, min: 0, max: 100, index: true },
    totalQuestions: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    durationSeconds: { type: Number, required: true },
    skillBreakdown: { type: Map, of: Number, default: () => new Map() },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    nextSteps: { type: [String], default: [] },
    completedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

const SkillGapSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    roleId: { type: String, required: true, index: true },
    skillKey: { type: String, required: true },
    currentScore: { type: Number, required: true },
    requiredScore: { type: Number, required: true },
    gap: { type: Number, required: true },
    priorityScore: { type: Number, required: true, index: true },
    priorityLevel: { type: String, enum: ['Critical', 'High', 'Moderate', 'Low'], required: true },
  },
  { timestamps: true }
);

const RecommendationSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    roleId: { type: String, required: true },
    skillKey: { type: String, required: true },
    priorityRank: { type: Number, required: true },
    message: { type: String, required: true },
    estimatedImpactPoints: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const LearningProgressSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    skillKey: { type: String, required: true, index: true },
    status: { type: String, enum: ['completed', 'in_progress', 'recommended', 'locked'], required: true },
    completionPercent: { type: Number, default: 0, min: 0, max: 100 },
    lastStudiedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

LearningProgressSchema.index({ studentId: 1, skillKey: 1 }, { unique: true });

export const StudentModel = mongoose.models.Student || mongoose.model('Student', StudentSchema);
export const SkillModel = mongoose.models.Skill || mongoose.model('Skill', SkillSchema);
export const JobRoleModel = mongoose.models.JobRole || mongoose.model('JobRole', JobRoleSchema);
export const AssessmentModel = mongoose.models.Assessment || mongoose.model('Assessment', AssessmentSchema);
export const SkillGapModel = mongoose.models.SkillGap || mongoose.model('SkillGap', SkillGapSchema);
export const RecommendationModel = mongoose.models.Recommendation || mongoose.model('Recommendation', RecommendationSchema);
export const LearningProgressModel = mongoose.models.LearningProgress || mongoose.model('LearningProgress', LearningProgressSchema);
