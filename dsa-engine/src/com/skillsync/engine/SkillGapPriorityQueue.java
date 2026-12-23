package com.skillsync.engine;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

/**
 * Priority Queue (Binary Max-Heap) to prioritize skill gaps based on
 * weighted severity: (required - current) * roleImportanceMultiplier.
 */
public class SkillGapPriorityQueue {
    public record GapEntry(
        String skillKey,
        String skillName,
        int currentScore,
        int requiredScore,
        int gap,
        double priorityScore,
        String priorityLevel
    ) {}

    public static List<GapEntry> prioritizeGaps(List<GapEntry> rawGaps) {
        PriorityQueue<GapEntry> maxHeap = new PriorityQueue<>(
            Comparator.comparingDouble(GapEntry::priorityScore).reversed()
                .thenComparing(Comparator.comparingInt(GapEntry::gap).reversed())
                .thenComparing(GapEntry::skillName)
        );

        for (GapEntry entry : rawGaps) {
            if (entry.gap() > 0) {
                maxHeap.offer(entry);
            }
        }

        List<GapEntry> ordered = new ArrayList<>();
        while (!maxHeap.isEmpty()) {
            ordered.add(maxHeap.poll());
        }
        return ordered;
    }

    public static GapEntry evaluate(String key, String name, int current, int required, double importance) {
        int gap = Math.max(0, required - current);
        double priority = Math.round(gap * importance * 10.0) / 10.0;
        String level = priority >= 35 ? "Critical" : priority >= 20 ? "High" : priority >= 10 ? "Moderate" : "Low";
        return new GapEntry(key, name, current, required, gap, priority, level);
    }
}
