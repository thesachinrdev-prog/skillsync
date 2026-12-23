# SkillSync AI — Java DSA Engine

Standalone Java microservice implementing the core algorithmic layer for SkillSync AI using zero external runtime dependencies (JDK 17+).

## Implemented Algorithms
1. **HashMap (`SkillHashMap.java`)** — O(1) average-time student skill lookup and weighted role compatibility calculation.
2. **MergeSort (`CandidateSorter.java`)** — Stable O(n log n) descending candidate readiness ranking.
3. **Priority Queue / Binary Max-Heap (`SkillGapPriorityQueue.java`)** — Prioritizes skill gaps by `(required - current) * importance`.
4. **Graph / Kahn's Topological Sort (`LearningRoadmapGraph.java`)** — Builds prerequisite-ordered learning paths across the skill DAG and classifies node unlock states.
5. **Binary Search (`RecordBinarySearch.java`)** — O(log n) threshold and exact-score queries over sorted assessment records.

## Compile & Run
```bash
javac -d out src/com/skillsync/engine/*.java
java -cp out com.skillsync.engine.DsaEngineServer
```

Configure `JAVA_DSA_URL=http://localhost:8081` in the Node.js backend `.env` to route live requests to this service.
