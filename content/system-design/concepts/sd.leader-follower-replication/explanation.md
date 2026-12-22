In **leader-follower replication**, one copy of the database, the **leader**, takes every write. The other copies, the **followers**, receive the leader's changes and serve reads.

**Why care:** it is the most common way databases replicate. "How does it work?" and "what is a read replica?" are standard questions.

**The rule: one writer.** Only the leader accepts writes. Followers are read-only copies.

**How a write spreads.**

1. The app sends `city = Pune` to the leader.
2. The leader applies it and appends it to its **change log**: a numbered list of every change, in order. Here it becomes entry #101.
3. The leader **streams** new log entries to each follower.
4. Each follower applies #101 to its own copy. Now every copy says Pune.

```text
leader     log: #99 #100 #101   city: Pune
follower 1 log: #99 #100 #101   city: Pune
follower 2 log: #99 #100 #101   city: Pune
```

**Order matters.** Followers apply entries in exactly the leader's order. Two changes to the same row applied in a different order would give a different result. One fixed order keeps every copy identical.

**Reads go to followers.** A follower that serves reads is called a **read replica**. Most apps read far more than they write, so adding followers adds read capacity without touching the leader.

**A write sent to a follower is rejected.** It must go to the leader. If followers accepted writes too, copies could disagree, with no single order of changes.

**The catch: replication lag.** Streaming takes a moment, so a follower can be slightly behind the leader. Right after a write, a read from a lagging follower may still return the old value:

```text
leader:     #102 applied  -> city: Goa
follower 2: #102 not yet  -> city: Pune   (stale for a moment)
```

If the leader fails, one follower can be promoted to become the new leader.

> In leader-follower replication one leader takes every write and streams its change log to followers, which apply it in the same order and serve reads as read replicas. Followers are read-only and can lag slightly, so a read may briefly be stale.
