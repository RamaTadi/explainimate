The **CAP theorem** says: when the network splits a replicated database apart, each node must choose between giving correct answers and giving any answer at all.

Why care: "state the CAP theorem" and "is this database CP or AP?" are standard interview questions, and "pick any two of three" is a standard wrong answer.

**The three letters:**

- **C, consistency**: every read returns the latest write, as if there were one copy.
- **A, availability**: every request to a working node gets a normal answer, not an error.
- **P, partition tolerance**: the system keeps running when a **network partition** cuts nodes off from each other.

**Why you can't have all three.** Two copies, N1 and N2, both hold `x = 1`. A partition cuts them apart.

```text
client → N1:  write x = 2          N1: x = 2  |  N2: x = 1
client → N2:  read x   →   N2 can't reach N1. Now what?
  refuse or time out   → consistent, not available   (CP)
  answer x = 1         → available, not consistent   (AP)
```

N2 cannot return 2: it never heard about it. So it either refuses, or answers with old data. There is no third option.

**"Pick two" is misleading.** In a system spread over a network, partitions will happen, so you can't give up P. The real statement: **during a partition, choose C or A.** When the network is healthy, you can have both. Which side you lean to depends on the data: a bank balance should refuse (CP); a like counter can answer stale (AP).

**PACELC fills in the normal case.** If **P**artition: choose **A**vailability or **C**onsistency. **E**lse: choose **L**atency or **C**onsistency. Even with no failures, staying consistent means each write waits for the copies to confirm, which is slower.

```text
PC/EC: refuses in a partition, waits for copies normally   (e.g. etcd, ZooKeeper)
PA/EL: answers in a partition, replies fast normally       (Dynamo-style stores)
```

Many databases let you pick per request, so the honest answer to "is X CP or AP?" is often "depends on how it is configured."

> CAP: during a network partition, a node cut off from the others must either refuse requests to stay consistent or answer with possibly stale data to stay available. Partitions are unavoidable, so the choice is C or A. PACELC adds that, without partitions, you trade latency for consistency.
