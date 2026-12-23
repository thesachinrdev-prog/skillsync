package com.skillsync.engine;

import java.util.*;

/**
 * Directed Acyclic Graph (DAG) representing skill prerequisites.
 * Uses Kahn's topological sort to compute deterministic learning order
 * and classify nodes as Completed, In Progress, Unlocked, or Locked.
 */
public class LearningRoadmapGraph {
    public record GraphNode(String id, String label, int masteryThreshold, List<String> prerequisites) {}
    public record RoadmapStep(String id, String label, int order, String status, int currentScore, List<String> prerequisites) {}

    public static List<RoadmapStep> buildLearningPath(
        List<GraphNode> nodes,
        SkillHashMap studentSkills
    ) {
        Map<String, GraphNode> nodeMap = new LinkedHashMap<>();
        Map<String, List<String>> adjacency = new HashMap<>();
        Map<String, Integer> inDegree = new HashMap<>();

        for (GraphNode node : nodes) {
            nodeMap.put(node.id(), node);
            adjacency.putIfAbsent(node.id(), new ArrayList<>());
            inDegree.putIfAbsent(node.id(), 0);
        }

        for (GraphNode node : nodes) {
            for (String prereq : node.prerequisites()) {
                if (nodeMap.containsKey(prereq)) {
                    adjacency.get(prereq).add(node.id());
                    inDegree.put(node.id(), inDegree.get(node.id()) + 1);
                }
            }
        }

        Queue<String> queue = new ArrayDeque<>();
        for (Map.Entry<String, Integer> entry : inDegree.entrySet()) {
            if (entry.getValue() == 0) {
                queue.offer(entry.getKey());
            }
        }

        List<String> topoOrder = new ArrayList<>();
        while (!queue.isEmpty()) {
            String current = queue.poll();
            topoOrder.add(current);
            for (String neighbor : adjacency.getOrDefault(current, List.of())) {
                int nextDegree = inDegree.get(neighbor) - 1;
                inDegree.put(neighbor, nextDegree);
                if (nextDegree == 0) {
                    queue.offer(neighbor);
                }
            }
        }

        List<RoadmapStep> path = new ArrayList<>();
        int index = 1;
        for (String id : topoOrder) {
            GraphNode node = nodeMap.get(id);
            int score = studentSkills.getSkillScore(id);
            boolean prereqsMet = node.prerequisites().stream()
                .allMatch(p -> !nodeMap.containsKey(p) || studentSkills.getSkillScore(p) >= nodeMap.get(p).masteryThreshold());

            String status;
            if (score >= node.masteryThreshold()) {
                status = "completed";
            } else if (!prereqsMet) {
                status = "locked";
            } else if (score > 0) {
                status = "in_progress";
            } else {
                status = "recommended";
            }

            path.add(new RoadmapStep(id, node.label(), index++, status, score, node.prerequisites()));
        }
        return path;
    }
}
