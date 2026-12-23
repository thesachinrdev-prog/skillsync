package com.skillsync.engine;

import java.util.HashMap;
import java.util.Map;

/**
 * HashMap-based student skill store enabling O(1) average-time lookup,
 * insertion, and weighted readiness aggregation.
 */
public class SkillHashMap {
    private final Map<String, Integer> scores;

    public SkillHashMap() {
        this.scores = new HashMap<>();
    }

    public SkillHashMap(Map<String, Integer> initial) {
        this.scores = new HashMap<>();
        if (initial != null) {
            for (Map.Entry<String, Integer> entry : initial.entrySet()) {
                putSkill(entry.getKey(), entry.getValue());
            }
        }
    }

    public void putSkill(String skillKey, int score) {
        if (skillKey == null || skillKey.isBlank()) return;
        int clamped = Math.max(0, Math.min(100, score));
        scores.put(skillKey.trim().toLowerCase(), clamped);
    }

    public int getSkillScore(String skillKey) {
        if (skillKey == null) return 0;
        return scores.getOrDefault(skillKey.trim().toLowerCase(), 0);
    }

    public boolean hasSkill(String skillKey) {
        return skillKey != null && scores.containsKey(skillKey.trim().toLowerCase());
    }

    public Map<String, Integer> snapshot() {
        return new HashMap<>(scores);
    }

    /**
     * Computes weighted compatibility percentage against a job role's required skills.
     */
    public double calculateRoleCompatibility(Map<String, Integer> requiredSkills) {
        if (requiredSkills == null || requiredSkills.isEmpty()) return 0.0;
        double weightedAchieved = 0.0;
        double totalRequired = 0.0;
        for (Map.Entry<String, Integer> req : requiredSkills.entrySet()) {
            int required = Math.max(1, req.getValue());
            int current = getSkillScore(req.getKey());
            weightedAchieved += Math.min(current, required);
            totalRequired += required;
        }
        return totalRequired == 0 ? 0.0 : Math.round((weightedAchieved / totalRequired) * 1000.0) / 10.0;
    }
}
