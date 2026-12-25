**Leader election** is how a group of servers picks one of them to be in charge, and picks a new one when the leader dies. Many replicated systems send every write through a single **leader** so that all copies apply changes in the same order.

Why care: if two servers both think they are the leader, both accept writes and the copies drift apart. That is called **split brain**. Elections must rule it out.

**The moving parts.**
- **Term:** a numbered period of time, 1, 2, 3, with at most one leader each. Every message carries its sender's term.
- **Heartbeat:** a small "I am alive" message the leader sends regularly.
- **Election timeout:** each follower runs a timer that heartbeats reset. Each follower picks a random length for it.

**An election, step by step.** Five servers; A leads term 1.

```text
A crashes            -> heartbeats stop, timers run
C's timer fires first -> C: term 2, votes for itself, asks B, D, E
B and D vote yes      -> C has 3 of 5 = a majority -> leader of term 2
```

**Why only one leader per term.** Each server votes **at most once per term**, for the first candidate that asks. A winner needs a **majority**, more than half. Two candidates would need two majorities, and any two majorities share a server, which cannot vote twice. So at most one candidate wins each term.

**Why the old leader can't cause damage.** A restarts and still believes it leads term 1. When it contacts the others, they reply with term 2. A server that sees a higher term than its own immediately becomes a follower. Writes from a stale leader are rejected because they carry an old term.

**Why random timeouts.** If two followers timed out together, they could split the votes 2 and 2 with nobody reaching 3. Random timeouts make that rare. When it does happen, both wait another random time and retry with a higher term.

**The trade-off.** While there is no leader, writes pause. A cluster that cannot reach a majority, for example 2 of 5 servers cut off, elects nobody. It chooses being unavailable over having two leaders.

> When followers stop getting heartbeats, one times out, starts a new term and asks for votes. Each server votes once per term and the winner needs a majority, so there is one leader per term; a leader that sees a higher term steps down.
