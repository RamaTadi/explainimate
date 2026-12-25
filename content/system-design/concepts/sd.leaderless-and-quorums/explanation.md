**Leaderless replication** has no leader. Each key lives on several replicas; the client, or a node acting for it, writes to all of them and reads from several.

**Why care.** It keeps working when some replicas are down, and its rule, **R + W > N**, is a classic interview question.

**The three numbers.**

- **N**: how many replicas store each key, for example 3.
- **W**: how many replicas must confirm a write before it counts as successful.
- **R**: how many replicas a read asks.

Every value carries a **version** number, so newer can be told from older.

**A small example** with N = 3, W = 2, R = 2.

```
write x = 7 (version 2) -> A ok, B ok, C is down   -> 2 acks = W, success
C comes back still holding x = 5 (version 1)
read x from B and C     -> B: 7 (v2), C: 5 (v1)    -> keep the newest: 7
```

**Why R + W > N works.** The W replicas written and the R replicas read cannot be separate groups: 2 + 2 is more than 3, so they share at least one replica. That replica has the latest successful write, and the version number picks it out. With W = 1 and R = 1, the two groups can miss each other and a read returns old data.

**Catching up stale replicas.**

- **Read repair**: a read that sees an old version writes the newer one back.
- **Hinted handoff**: if a home replica is down during a write, another node stores the write with a **hint**, a note saying who it belongs to, and hands it over when that replica returns.

**Tuning.** W = N gives the safest writes, but one down replica blocks them. R = 1 gives the fastest reads but they may be stale. N = 3, W = 2, R = 2 overlaps and still tolerates one failed replica. Even so, it is not a perfect guarantee, for example while a write is still in progress.

> "In leaderless replication a write succeeds once W of N replicas confirm, and a read asks R replicas and keeps the newest version. If R + W > N the read and write sets must overlap, so a read sees the latest successful write. Read repair and hinted handoff fix stale replicas."
