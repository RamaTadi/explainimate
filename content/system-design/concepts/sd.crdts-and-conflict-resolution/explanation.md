Replicas that accept writes independently, as in multi-leader or leaderless replication, sometimes change the same data without hearing from each other. When they reconnect they must **merge**, and the merge rule decides whether anything is lost.

**Why care.** "How do you resolve conflicting writes?" is the follow-up to every multi-region design, and **CRDTs** are the answer interviewers hope to hear named and explained.

**A small example.** A like counter lives on replicas A and B, both at 10. The network between them is cut. A records 2 likes (says 12) and B records 3 (says 13). The right total is 15.

- **Last write wins** keeps the newest value, 13, and silently drops A's 2 likes.
- **Adding** the two numbers gives 25, counting the first 10 twice.

A single number has lost the information needed to merge correctly.

**The CRDT idea.** A **CRDT** (conflict-free replicated data type) stores data in a shape whose merge is always correct. This counter keeps **one slot per replica**, and each replica only ever increases its own slot. The value is the sum of the slots.

```python
a = {"A": 6, "B": 4}         # 10 likes so far
b = {"A": 6, "B": 4}
a["A"] += 2                  # A's 2 likes go in A's slot
b["B"] += 3                  # B's 3 likes go in B's slot

def merge(x, y):
    return {k: max(x[k], y[k]) for k in x}

print(sum(merge(a, b).values()), sum(merge(b, a).values()))   # 15 15
```

**Why it works.** Taking the maximum of each slot gives the same result whatever the order, and merging the same state twice changes nothing. So replicas can exchange states in any order, as often as they like, and always end up equal.

**Other CRDTs** exist for sets (for example "an add beats a concurrent remove"), lists and collaborative text editing.

**Choosing a strategy.**

- **Last write wins**: simplest; fine when losing one of two concurrent edits is acceptable.
- **Custom merge code** or **asking the user**: when the business rule matters.
- **CRDTs**: automatic and safe for the types they cover, but they cannot enforce rules across replicas, such as "stock never below zero"; that still needs one place to decide.

> "Concurrent writes can be resolved by last-write-wins, which loses data, by custom merge logic, or by CRDTs: data types like per-replica counters and sets whose merge is order-independent, so replicas converge automatically without coordination."
