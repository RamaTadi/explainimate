**Consistent hashing** is a way to assign keys to servers so that adding or removing a server moves only a small share of the keys.

**Why care.** With plain hash partitioning, `shard = hash(key) % N`, the number of servers N is part of the formula. Change N and almost every key gets a new server, so nearly all the data must be copied at once.

**The problem in numbers** (illustrative hashes from 0 to 99):

```
key   hash   % 4   % 5
cat     7     3     2    moves
owl    41     1     1    stays
yak    94     2     4    moves
...   6 of 8 keys move when going from 4 to 5 servers
```

**The ring.** Bend the range of hash values, 0 to 99, into a circle.

1. Hash each **server** to get its position on the ring: A at 10, B at 35, C at 60, D at 85.
2. Hash each **key** to get its position too.
3. A key belongs to the **next server clockwise**. `owl` at 41 goes to C at 60; `yak` at 94 wraps past 99 to A at 10.

Each server owns the slice of ring just before it.

**Adding a server.** Put server E at 48. It takes over only the slice between B (35) and itself, so only `owl` moves. Every other key keeps its server. On average, adding or removing one server moves about **1/N** of the keys instead of nearly all of them.

**Virtual nodes.** With only a few points, slices have very different sizes, so some servers hold far more data. **Virtual nodes** place each server at many points on the ring, for example 100 or more. Each server then owns many small slices that average out to an even share. When a server joins, it takes a little from every other server; when one leaves, its load spreads over all the others instead of landing on one neighbour.

Consistent hashing is used by distributed caches and by leaderless databases to decide which nodes store each key.

> "With hash mod N, changing N remaps almost every key. Consistent hashing places servers and keys on a hash ring and gives each key to the next server clockwise, so adding or removing a server moves only about 1/N of the keys. Virtual nodes keep the load even."
