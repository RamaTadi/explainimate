**Failover** is what happens when the leader dies: a follower is promoted to be the new leader, and clients send their writes to it.

The **leader** is the database server that accepts writes; **followers** keep copies and receive its changes.

**Why care.** Without failover, a dead leader means no writes at all. Done carelessly, failover loses data or, worse, leaves two leaders.

**How failover works.**

1. **Detect.** The leader sends each follower a **heartbeat**, a small "I am alive" message, every second or so. If none arrives within a **timeout**, the followers decide the leader is dead. Too short a timeout triggers needless failovers on a brief hiccup; too long leaves writes down longer.
2. **Choose.** Promote the follower with the most changes, so the least data is lost. The new leader gets a higher **term** number, a counter that goes up with every new leader.
3. **Redirect.** Other followers copy from the new leader, and clients send writes to it.

**What can be lost.** With asynchronous replication, the old leader may have confirmed writes it never copied. The new leader does not have them, so they are gone.

**Split brain.** The old leader restarts and still believes it is the leader. A client that was not redirected keeps writing to it. Now **two leaders** accept different writes:

```
new leader (term 2):  balance = 50
old leader (term 1):  balance = 30    <- split brain: the data has forked
```

Merging two forked copies later is painful, and some writes will be thrown away.

**Preventing it.**

- **Fencing with terms.** Every write and message carries the sender's term. Servers reject anything from an older term. The old leader's term-1 writes fail, it learns that term 2 exists, and it steps down to follower.
- **Majority vote.** A follower becomes leader only with votes from a majority of the servers, such as 2 of 3. Two groups cannot both hold a majority, so a cut-off minority can never elect its own leader.

> "When heartbeats stop for a timeout, promote the most up-to-date follower and redirect clients; unreplicated writes may be lost. The danger is split brain, an old leader still accepting writes. Prevent it with term numbers that fence out the old leader and a majority vote to elect."
