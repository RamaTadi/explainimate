**Bidirectional BFS** finds the shortest path between **one start and one goal** by searching from both ends at once. Two breadth-first search (BFS) waves grow toward each other and stop when they **meet in the middle**.

Why care: "Word Ladder" (turn one word into another, one letter at a time) and "how would you speed up BFS for a single start and target?" are classic questions.

**Why one wave is expensive.** BFS explores level by level. If every node has about **b** neighbours (the branching factor), level k holds about b^k nodes. To reach a goal d steps away, one wave touches about **b^d** nodes. With b = 10 and d = 6 (illustrative numbers), that is about 1,000,000.

**Two half-depth waves.** Grow one wave from the start and one from the goal, a level at a time. Each only needs to go about d/2 deep before they touch, so the work is about **2 · b^(d/2)**: 2 × 10^3 = 2,000 in the same example. The saving grows with the depth.

```python
def bidirectional_bfs(graph, start, goal):
    if start == goal:
        return 0
    front, back = {start}, {goal}          # the two current frontiers
    seen = {start, goal}
    steps = 0
    while front and back:
        if len(front) > len(back):         # grow the smaller wave
            front, back = back, front
        steps += 1
        nxt = set()
        for u in front:
            for v in graph[u]:
                if v in back:              # the waves touch
                    return steps
                if v not in seen:
                    seen.add(v)
                    nxt.add(v)
        front = nxt
    return -1                              # not connected

line = {"S": ["a"], "a": ["S", "b"], "b": ["a", "c"],
        "c": ["b", "G"], "G": ["c"]}
print(bidirectional_bfs(line, "S", "G"))   # 4
```

**How it works.** Each round grows the **smaller** frontier (the nodes found in the latest level) by one level, which keeps both waves small. When a neighbour is already in the other wave's frontier, the waves touch, and the path length is the number of levels grown on both sides together.

**When you can use it.**
- There is **one known goal**, not "any node that matches".
- You can walk edges **backwards** from the goal. In a directed graph, the goal's wave follows reversed edges.
- Edges are unweighted (each step costs 1), as in plain BFS.

**Cost.** The worst case is still O(V + E), like BFS. The gain is in practice: about 2 · b^(d/2) nodes instead of b^d.

> "Bidirectional BFS runs one BFS from the start and one from the goal, growing the smaller frontier each round, and stops when they meet. Each goes about half as deep, so roughly 2·b^(d/2) nodes instead of b^d. Needs a known goal and reversible edges."
