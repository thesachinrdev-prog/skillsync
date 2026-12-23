package com.skillsync.engine;

import java.util.ArrayList;
import java.util.List;

/**
 * Deterministic MergeSort (O(n log n), stable) to rank candidates
 * in descending order by calculated career readiness score.
 */
public class CandidateSorter {
    public record CandidateRecord(String id, String name, String department, double readinessScore) {}

    public static List<CandidateRecord> sortByReadinessDescending(List<CandidateRecord> candidates) {
        if (candidates == null || candidates.size() <= 1) {
            return candidates == null ? new ArrayList<>() : new ArrayList<>(candidates);
        }
        List<CandidateRecord> working = new ArrayList<>(candidates);
        mergeSort(working, 0, working.size() - 1);
        return working;
    }

    private static void mergeSort(List<CandidateRecord> list, int left, int right) {
        if (left >= right) return;
        int mid = left + (right - left) / 2;
        mergeSort(list, left, mid);
        mergeSort(list, mid + 1, right);
        merge(list, left, mid, right);
    }

    private static void merge(List<CandidateRecord> list, int left, int mid, int right) {
        List<CandidateRecord> temp = new ArrayList<>(right - left + 1);
        int i = left;
        int j = mid + 1;
        while (i <= mid && j <= right) {
            CandidateRecord a = list.get(i);
            CandidateRecord b = list.get(j);
            if (a.readinessScore() > b.readinessScore()
                    || (Double.compare(a.readinessScore(), b.readinessScore()) == 0
                        && a.name().compareToIgnoreCase(b.name()) <= 0)) {
                temp.add(a);
                i++;
            } else {
                temp.add(b);
                j++;
            }
        }
        while (i <= mid) temp.add(list.get(i++));
        while (j <= right) temp.add(list.get(j++));
        for (int k = 0; k < temp.size(); k++) {
            list.set(left + k, temp.get(k));
        }
    }
}
