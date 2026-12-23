import type {
  AssessmentRecord,
  CandidateRankEntry,
  JobMatchResult,
  JobRole,
  RoadmapNodeResult,
  SkillDefinition,
  SkillGapItem,
  StudentPublic,
} from '../shared/types.ts';

/**
 * 1:1 TypeScript mirror of the standalone Java DSA Engine (/dsa-engine/).
 * Proxies health/metadata probes to JAVA_DSA_URL when configured & reachable,
 * while guaranteeing exact algorithmic outputs in preview environments.
 */

const JAVA_DSA_URL = (process.env.JAVA_DSA_URL || '').trim();

export async function probeJavaDsaEngine(): Promise<boolean> {
  if (!JAVA_DSA_URL) return false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 800);
    const res = await fetch(`${JAVA_DSA_URL.replace(/\/$/, '')}/health`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

/** 1. HashMap: O(1) normalized student skill lookup */
export class SkillHashMap {
  private map: Map<string, number>;

  constructor(skills: Record<string, number>) {
    this.map = new Map<string, number>();
    for (const [k, v] of Object.entries(skills || {})) {
      this.map.set(k.trim().toLowerCase(), clampScore(v));
    }
  }

  get(skillKey: string): number {
    return this.map.get(skillKey.trim().toLowerCase()) ?? 0;
  }

  set(skillKey: string, score: number): void {
    this.map.set(skillKey.trim().toLowerCase(), clampScore(score));
  }

  entries(): Record<string, number> {
    const out: Record<string, number> = {};
    this.map.forEach((v, k) => {
      out[k] = v;
    });
    return out;
  }
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** Overall readiness calculation using core weighted pillars */
export function calculateOverallReadiness(skills: Record<string, number>): number {
  const hash = new SkillHashMap(skills);
  const weights: Array<[string, number]> = [
    ['java', 0.16],
    ['dsa', 0.22],
    ['react', 0.16],
    ['nodejs', 0.15],
    ['mongodb', 0.13],
    ['aptitude', 0.10],
    ['communication', 0.08],
  ];
  let weightedSum = 0;
  let totalWeight = 0;
  for (const [key, w] of weights) {
    weightedSum += hash.get(key) * w;
    totalWeight += w;
  }
  return Math.round((weightedSum / totalWeight) * 10) / 10;
}

/** 2. Priority Queue (Binary Max-Heap) for skill gaps */
class MaxHeap<T> {
  private items: T[] = [];
  constructor(private compare: (a: T, b: T) => number) {}

  get size(): number {
    return this.items.length;
  }

  push(item: T): void {
    this.items.push(item);
    this.siftUp(this.items.length - 1);
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  private siftUp(index: number): void {
    let i = index;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.compare(this.items[i], this.items[parent]) <= 0) break;
      [this.items[i], this.items[parent]] = [this.items[parent], this.items[i]];
      i = parent;
    }
  }

  private siftDown(index: number): void {
    let i = index;
    const n = this.items.length;
    while (true) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let largest = i;
      if (left < n && this.compare(this.items[left], this.items[largest]) > 0) largest = left;
      if (right < n && this.compare(this.items[right], this.items[largest]) > 0) largest = right;
      if (largest === i) break;
      [this.items[i], this.items[largest]] = [this.items[largest], this.items[i]];
      i = largest;
    }
  }
}

export function prioritizeSkillGaps(
  skills: Record<string, number>,
  role: JobRole,
  skillCatalog: SkillDefinition[]
): SkillGapItem[] {
  const hash = new SkillHashMap(skills);
  const catalogByKey = new Map(skillCatalog.map((s) => [s.key, s]));
  const maxHeap = new MaxHeap<SkillGapItem>((a, b) => {
    if (a.priorityScore !== b.priorityScore) return a.priorityScore - b.priorityScore;
    if (a.gap !== b.gap) return a.gap - b.gap;
    return b.skillName.localeCompare(a.skillName);
  });

  for (const req of role.requirements) {
    const currentScore = hash.get(req.skillKey);
    const gap = Math.max(0, req.requiredScore - currentScore);
    const priorityScore = Math.round(gap * req.weight * 10) / 10;
    const priorityLevel: SkillGapItem['priorityLevel'] =
      priorityScore >= 35
        ? 'Critical'
        : priorityScore >= 20
        ? 'High'
        : priorityScore >= 10
        ? 'Moderate'
        : 'Low';

    const def = catalogByKey.get(req.skillKey);
    const recommendation =
      gap === 0
        ? `Target met for ${role.title}. Maintain depth with advanced project practice.`
        : gap >= 25
        ? `Close a ${gap}-point gap by dedicating ${def?.estimatedHours ?? 18} focused hours to ${req.skillName} fundamentals and timed drills.`
        : `Gain +${gap} points in ${req.skillName} through targeted implementation exercises and one applied assessment.`;

    maxHeap.push({
      skillKey: req.skillKey,
      skillName: req.skillName,
      category: def?.category ?? 'Programming',
      currentScore,
      requiredScore: req.requiredScore,
      gap,
      weight: req.weight,
      priorityScore,
      priorityLevel,
      recommendation,
    });
  }

  const ordered: SkillGapItem[] = [];
  while (maxHeap.size > 0) {
    ordered.push(maxHeap.pop()!);
  }
  return ordered;
}

/** Intelligent job matching derived deterministically from real skill scores & role weights */
export function calculateJobMatches(
  skills: Record<string, number>,
  roles: JobRole[]
): JobMatchResult[] {
  const hash = new SkillHashMap(skills);

  const matches = roles.map((role) => {
    let weightedAchieved = 0;
    let totalWeightedRequired = 0;
    const matchingSkills: JobMatchResult['matchingSkills'] = [];
    const missingSkills: JobMatchResult['missingSkills'] = [];

    for (const req of role.requirements) {
      const currentScore = hash.get(req.skillKey);
      const effective = Math.min(currentScore, req.requiredScore);
      weightedAchieved += effective * req.weight;
      totalWeightedRequired += req.requiredScore * req.weight;

      if (currentScore >= req.requiredScore - 10) {
        matchingSkills.push({
          skillKey: req.skillKey,
          skillName: req.skillName,
          currentScore,
          requiredScore: req.requiredScore,
        });
      } else {
        missingSkills.push({
          skillKey: req.skillKey,
          skillName: req.skillName,
          currentScore,
          requiredScore: req.requiredScore,
          gap: req.requiredScore - currentScore,
        });
      }
    }

    const compatibility =
      totalWeightedRequired === 0
        ? 0
        : Math.round((weightedAchieved / totalWeightedRequired) * 100);

    missingSkills.sort((a, b) => b.gap - a.gap);

    const topStrengthNames = matchingSkills
      .slice(0, 3)
      .map((s) => s.skillName)
      .join(', ');
    const topGapNames = missingSkills
      .slice(0, 2)
      .map((s) => s.skillName)
      .join(' and ');

    const explanation =
      missingSkills.length === 0
        ? `Strong alignment across every required skill for ${role.title}. Your proficiency meets or exceeds the core benchmarks.`
        : matchingSkills.length === 0
        ? `Early-stage alignment with ${role.title}. Prioritize building foundational strength in ${topGapNames} to raise compatibility quickly.`
        : `You match ${role.title} at ${compatibility}% driven by solid foundations in ${topStrengthNames}. Closing your gap in ${topGapNames} unlocks the highest immediate lift.`;

    const topRecommendations = missingSkills.slice(0, 3).map(
      (m) => `Raise ${m.skillName} from ${m.currentScore} to ${m.requiredScore} (+${m.gap} pts needed)`
    );

    return {
      role,
      compatibility,
      matchingSkills,
      missingSkills,
      explanation,
      topRecommendations,
    };
  });

  return mergeSortMatchesDescending(matches);
}

/** 3. MergeSort: O(n log n) deterministic descending candidate ranking */
export function rankCandidatesMergeSort(
  students: StudentPublic[],
  skillCatalog: SkillDefinition[]
): CandidateRankEntry[] {
  const nameByKey = new Map(skillCatalog.map((s) => [s.key, s.name]));

  const records = students
    .filter((s) => s.role === 'student')
    .map((s) => {
      const entries = Object.entries(s.skills);
      entries.sort((a, b) => b[1] - a[1]);
      const topKey = entries[0]?.[0] ?? 'java';
      const weakKey = entries[entries.length - 1]?.[0] ?? 'dsa';
      return {
        id: s.id,
        name: s.name,
        email: s.email,
        department: s.department,
        graduationYear: s.graduationYear,
        readinessScore: s.readinessScore,
        previousReadinessScore: s.previousReadinessScore,
        topSkill: nameByKey.get(topKey) ?? topKey,
        weakestSkill: nameByKey.get(weakKey) ?? weakKey,
      };
    });

  const sorted = mergeSort(records, (a, b) => {
    if (a.readinessScore !== b.readinessScore) return b.readinessScore - a.readinessScore;
    return a.name.localeCompare(b.name);
  });

  return sorted.map((item, idx) => ({ rank: idx + 1, ...item }));
}

function mergeSortMatchesDescending(matches: JobMatchResult[]): JobMatchResult[] {
  return mergeSort(matches, (a, b) => {
    if (a.compatibility !== b.compatibility) return b.compatibility - a.compatibility;
    return a.role.title.localeCompare(b.role.title);
  });
}

function mergeSort<T>(arr: T[], comparator: (a: T, b: T) => number): T[] {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid), comparator);
  const right = mergeSort(arr.slice(mid), comparator);
  const result: T[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (comparator(left[i], right[j]) <= 0) {
      result.push(left[i++]);
    } else {
      result.push(right[j++]);
    }
  }
  return result.concat(left.slice(i), right.slice(j));
}

/** 4. Graph (DAG + Kahn's Topological Sort) for prerequisite-based learning roadmap */
export function buildLearningRoadmapDAG(
  skillCatalog: SkillDefinition[],
  skills: Record<string, number>
): RoadmapNodeResult[] {
  const hash = new SkillHashMap(skills);
  const nodeMap = new Map(skillCatalog.map((s) => [s.key, s]));
  const adjacency = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const node of skillCatalog) {
    adjacency.set(node.key, []);
    inDegree.set(node.key, 0);
  }

  for (const node of skillCatalog) {
    for (const prereq of node.prerequisites) {
      if (nodeMap.has(prereq)) {
        adjacency.get(prereq)!.push(node.key);
        inDegree.set(node.key, (inDegree.get(node.key) ?? 0) + 1);
      }
    }
  }

  const queue: string[] = [];
  inDegree.forEach((deg, key) => {
    if (deg === 0) queue.push(key);
  });

  const orderedKeys: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift()!;
    orderedKeys.push(current);
    for (const next of adjacency.get(current) ?? []) {
      const updated = (inDegree.get(next) ?? 0) - 1;
      inDegree.set(next, updated);
      if (updated === 0) queue.push(next);
    }
  }

  // Fallback for any disconnected/cyclic edge cases
  for (const node of skillCatalog) {
    if (!orderedKeys.includes(node.key)) orderedKeys.push(node.key);
  }

  return orderedKeys.map((key, index) => {
    const def = nodeMap.get(key)!;
    const currentScore = hash.get(key);
    const prereqsMet = def.prerequisites.every((p) => {
      const pDef = nodeMap.get(p);
      return !pDef || hash.get(p) >= pDef.masteryThreshold;
    });

    let status: RoadmapNodeResult['status'];
    if (currentScore >= def.masteryThreshold) {
      status = 'completed';
    } else if (!prereqsMet) {
      status = 'locked';
    } else if (currentScore >= 35) {
      status = 'in_progress';
    } else {
      status = 'recommended';
    }

    return {
      id: def.id,
      key: def.key,
      label: def.name,
      category: def.category,
      order: index + 1,
      status,
      currentScore,
      masteryThreshold: def.masteryThreshold,
      prerequisites: def.prerequisites,
      estimatedHours: def.estimatedHours,
      description: def.description,
      resources: def.resources,
    };
  });
}

/** 5. Binary Search (O(log n)) over sorted assessment records */
export function binarySearchAssessmentsAtOrAbove(
  records: AssessmentRecord[],
  minScore: number
): AssessmentRecord[] {
  const sortedAsc = [...records].sort((a, b) => a.score - b.score);
  let low = 0;
  let high = sortedAsc.length - 1;
  let firstIdx = -1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (sortedAsc[mid].score >= minScore) {
      firstIdx = mid;
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }

  if (firstIdx === -1) return [];
  return sortedAsc.slice(firstIdx).reverse();
}
