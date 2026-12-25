Once you run more than one app server, you have to decide **where the cache lives**: inside each server, or in one shared place.

Why care: "In-process cache vs Redis?" is a common question, and the answer shows whether you think about several servers at once.

**Local (in-process) cache.** Each server keeps a cache in its own memory, for example a Python dictionary.

```python
local = {}                              # one per server process

def get_user(uid):
    if uid not in local:
        local[uid] = db.read_user(uid)  # each server loads it separately
    return local[uid]
```

It is the fastest option: no network, just a memory lookup. But with three servers you get three separate caches:

- **Duplicated work and memory.** Each server misses and loads the same user on its own, and stores its own copy.
- **Inconsistent answers.** A user renames themselves through server 1. Server 1 clears its copy; servers 2 and 3 still hold the old name. The next request lands wherever the **load balancer** (the component that spreads requests over servers) sends it, so the user may see the old name.
- **Lost on restart.** Every deploy starts each cache empty.

**Distributed (shared) cache.** One cache service, such as **Redis** or Memcached, runs on its own machines, and every app server talks to it over the network.

- **One copy** of each key, loaded once for everyone.
- **One delete** after a write, and every server reads the fresh value.
- It survives app restarts, and it can grow by spreading keys across several cache machines.

The cost: each lookup is a network round trip, still far faster than the database, and you now run one more system that must stay up.

**In practice** most systems use a shared cache, and sometimes add a tiny local cache with a very short TTL (expiry time) for a few extremely hot keys that rarely change. On Redis vs Memcached: both are in-memory key-value caches; Redis also offers data structures like lists and sorted sets, plus replication.

> A local cache is fastest but each server has its own copy, so data is duplicated and goes stale on the other servers after a change. A distributed cache like Redis is one shared copy: one delete updates everyone and it survives restarts, at the cost of a network hop.
