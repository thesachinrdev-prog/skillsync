package com.skillsync.engine;

import java.util.List;

/**
 * Binary Search (O(log n)) over sorted assessment and skill records.
 * Supports exact score lookup and lower-bound threshold searches.
 */
public class RecordBinarySearch {
    public record ScoredRecord(String id, String title, int score) {}

    /**
     * Searches a score-ascending sorted list for the first index with score >= targetScore.
     * Returns -1 if all records fall below targetScore.
     */
    public static int findFirstAtOrAbove(List<ScoredRecord> sortedAscending, int targetScore) {
        if (sortedAscending == null || sortedAscending.isEmpty()) return -1;
        int low = 0;
        int high = sortedAscending.size() - 1;
        int answer = -1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (sortedAscending.get(mid).score() >= targetScore) {
                answer = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return answer;
    }

    /**
     * Exact score match using Binary Search on a score-ascending sorted list.
     */
    public static int findExactScore(List<ScoredRecord> sortedAscending, int targetScore) {
        if (sortedAscending == null || sortedAscending.isEmpty()) return -1;
        int low = 0;
        int high = sortedAscending.size() - 1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            int value = sortedAscending.get(mid).score();
            if (value == targetScore) return mid;
            if (value < targetScore) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }
}
