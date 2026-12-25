When data is copied to several servers, a write reaches them at different moments. **Consistency** describes what a read returns in the meantime.

Why care: "strong vs eventual consistency?" is asked in almost every system design interview, usually with "when is eventual OK?"

Picture a post with 10 likes, stored on a primary database and two **replicas** (copies that answer reads). Someone likes it, so the count becomes 11.

**Strong consistency: wait for the copies.** The primary sends the new value to the replicas and confirms the write only after they have it. From then on, every read from any copy returns 11. It behaves as if there were one copy.

- Cost: writes are slower, because they wait for the slowest copy.
- Cost: if a replica can't be reached, the system may refuse the write rather than risk a stale read.

**Eventual consistency: confirm now, catch up later.** The primary confirms the write at once and sends it to the replicas in the background.

```text
t = 0     primary: 11   replica 1: 10   replica 2: 10   ← write confirmed
t = 0.2   primary: 11   replica 1: 11   replica 2: 10   ← a read here sees 10
t = 0.5   primary: 11   replica 1: 11   replica 2: 11   ← converged
```

For a short window, a read from a lagging replica returns the **old** value. But if writes stop, every copy ends up with the same value. "Eventually" means "soon, once the copies catch up", with no fixed deadline.

- Benefit: fast writes, and reads keep working even when some copies are cut off.
- Cost: reads can be briefly stale.

**When is eventual consistency acceptable?** When a briefly old value does no real harm: like counts, view counts, social feeds, reviews, search results.

**When is it not?** When acting on an old value causes damage: a bank balance before a withdrawal, the last seat on a flight, a revoked permission. Those need strong consistency, at least for that piece of data.

> Strong consistency means every read sees the latest confirmed write, because writes wait for the copies; it costs speed and availability. Eventual consistency confirms immediately and copies catch up, so reads can be briefly stale. Fine for likes and feeds, not for balances or stock.
