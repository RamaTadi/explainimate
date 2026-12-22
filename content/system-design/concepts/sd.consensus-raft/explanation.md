**Consensus** is getting several servers to agree on the same sequence of decisions, even when some of them crash. **Raft** is a popular, easy-to-follow way to do it.

Why care: anything that must have exactly one answer across machines needs it, such as "who is the leader" or "what is the current config". Interviewers ask what problem consensus solves and how a Raft election works.

**The shape of the problem.** Each server keeps a **log**: a numbered list of commands such as `x=1`, `y=2`. If every server applies the same log in the same order, every server ends with the same data. So consensus boils down to keeping the logs identical.

**Step 1: elect a leader.** Servers vote, one vote each per **term** (a numbered period). The candidate with a **majority**, more than half, becomes leader. Only the leader accepts new commands.

**Step 2: replicate, then commit.**

```text
client -> leader: x=5          leader appends entry 3
leader -> followers: entry 3    S2, S3 store it and confirm
3 of 5 hold it                  entry 3 is COMMITTED
leader applies x=5, replies OK  slow S4 and crashed S5 catch up later
```

An entry is **committed**, meaning final and safe to apply, once a majority has stored it. The leader does not wait for every follower.

**Why committed entries survive.** Suppose the leader then crashes. A new candidate needs votes from a majority. A server refuses to vote for a candidate whose log is behind its own. Any voting majority overlaps the majority that stored entry 3, so at least one voter has it and blocks a candidate that lacks it. The new leader always holds every committed entry, then copies missing entries to the followers that are behind.

**What it costs.** Each write waits for a majority to respond. With 5 servers, Raft keeps working with 2 down. With 3 down, no majority exists: no leader is elected and nothing new commits. It chooses to stop rather than let two servers decide differently.

**Where you meet it.** You rarely write consensus yourself. Coordination stores and some databases use it internally to hold leader identity, locks and configuration.

> Consensus makes servers agree on one ordered log despite crashes. Raft elects a leader by majority vote; the leader commits an entry once a majority stores it, and only up-to-date servers can win later elections, so committed entries are never lost.
