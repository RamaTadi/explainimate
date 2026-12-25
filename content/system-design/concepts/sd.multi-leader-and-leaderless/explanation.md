There are three common ways to replicate data, and they differ in **who is allowed to accept a write**.

- **Single leader**: one server, the leader, takes every write; followers copy it.
- **Multi-leader**: several leaders, usually one per data centre, each take writes and sync with each other.
- **Leaderless**: any replica takes writes. A write is sent to several replicas and succeeds once enough of them, a **quorum**, confirm.

**Why care.** "Which replication topology would you choose?" is really a question about **write conflicts**, and this comparison is the answer.

**One example, three outcomes.** Ana sets `theme = red` and Bo sets `theme = blue` at the same moment.

```
single leader:  both writes reach one leader -> red, then blue -> everyone: blue
multi-leader:   red lands in Europe, blue in the US -> leaders swap -> conflict
leaderless:     red reaches R1, R2; blue reaches R2, R3 -> R2 holds both -> conflict
```

**Why the difference.** A single leader puts every write into **one order**, so "which came last" always has an answer. With several places accepting writes, two writes can happen without either knowing about the other. Nothing says which one wins, so the system must apply a **conflict rule**:

- **last write wins**: keep the one with the newest timestamp; simple, but the other edit is silently lost;
- **merge** the values, automatically for data types designed for it, or in application code;
- **ask the user**, like a "which version do you want to keep?" prompt.

**The trade-offs.**

- Single leader: simplest and conflict-free. But users far from the leader wait for the round trip, and if the leader dies, writes stop until a failover.
- Multi-leader: fast local writes in every region, and a region keeps writing if another goes down.
- Leaderless: no failover at all; writes keep working while a few replicas are down. Reads and writes each wait for several replicas.

**Judgment.** Start with a single leader. Pay for conflicts only when you need local writes in many regions, offline devices that sync later, or writes that never stop.

> "Single-leader replication orders all writes in one place, so no conflicts but one write bottleneck and failover. Multi-leader gives local writes per region; leaderless lets any replica accept writes via quorums. Both keep writing through failures but need a conflict rule such as last-write-wins or merging."
