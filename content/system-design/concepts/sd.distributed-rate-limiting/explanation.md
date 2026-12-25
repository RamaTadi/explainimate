A rate limit like "10 requests per minute per user" is easy on one server: keep a counter in memory. Real APIs run on many servers behind a **load balancer**, which spreads requests across them. Then the counting breaks.

Why care: "how do you rate-limit across a cluster?" is a standard follow-up once you have explained the token bucket.

**Local counters give N times the limit.** With 3 servers, each sees about a third of the user's requests. Each server allows 10, so the user gets **30**. The more servers you add, the looser the limit.

**Fix: one shared count.** Keep the counter in a **shared store** that every server asks, usually a fast in-memory store. Use one key per user per window, such as `user42:12:01`.

**The update must be atomic.** An operation is **atomic** when it happens as one indivisible step that nothing can interleave with. Read-then-write is not:

1. Servers A and B both read the counter: 9.
2. Both see 9 < 10 and allow the request.
3. Both write 10.

Eleven requests passed. This is a **race condition**: the result depends on the timing of two concurrent actors. The store's atomic increment adds one and returns the new value in a single step, so A gets 10 (allow) and B gets 11 (reject).

```python
def allow(store, user, minute, limit=10):
    key = f"{user}:{minute}"
    count = store.incr(key)    # atomic +1, returns new value
    if count == 1:
        store.expire(key, 60)  # old windows expire
    return count <= limit
```

A token bucket works the same way: store each user's tokens and last-refill time, and run the refill-and-spend logic as one atomic script inside the store.

**Trade-offs.**
- Every request now makes an extra network call to the store.
- The store is a critical dependency. If it is down, choose to **fail open** (allow traffic, risk overload) or **fail closed** (reject traffic, risk an outage), and replicate it.
- To save calls, servers can count locally and sync with the store every second or so. The limit becomes slightly approximate.

> Per-server counters give N times the limit, so I keep each user's count in a shared in-memory store and update it atomically, with increment-and-return or a script for a token bucket. That costs a network hop per request, and I decide whether to fail open or closed if the store is down.
