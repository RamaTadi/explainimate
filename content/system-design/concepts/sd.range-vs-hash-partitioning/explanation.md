Once you shard, you need a rule that says which shard holds each key. The two basic rules are **range** and **hash** partitioning.

**Why care.** The rule decides which queries are cheap and whether one shard ends up doing all the work. "Range vs hash sharding?" is a common interview question.

**Range partitioning.** Each shard owns a continuous range of keys:

```
shard 1: keys 1–4     shard 2: keys 5–8     shard 3: keys 9–12
```

Neighbouring keys stay together, in order. A **range query**, such as "keys 5 to 8" or "orders from last week", goes to one shard, or a few.

The weakness is **hot spots**. If keys always increase, like timestamps or auto-increment ids, every new key falls into the last range, so one shard takes every new write. Ranges also need good split points, or some shards grow much bigger than others.

**Hash partitioning.** A **hash function** turns each key into a scrambled number, and the remainder after dividing by the number of shards picks the shard:

```python
shard = hash(key) % 3
```

Neighbouring keys land on unrelated shards, so load spreads evenly, even for always-increasing keys. The weakness is order. Keys 5 to 8 are now scattered, so a range query must ask **every** shard and merge the results. Point lookups, "get key 7", still go to one shard.

**Side by side.**

- Range: keeps order, cheap range scans; risk of hot spots.
- Hash: even load; range queries hit every shard.

**A common mix.** Use a **compound key** with two parts. Hash the first part, such as the user id, to choose the shard; keep the second part, such as time, sorted within the shard. "This user's messages from last week" then hits one shard and reads one sorted range, while users spread evenly.

One more catch: plain `hash(key) % N` moves almost every key when N changes. Consistent hashing, the next idea, fixes that.

> "Range partitioning keeps neighbouring keys together, so range scans hit one shard, but increasing keys create a hot last shard. Hash partitioning spreads keys evenly but scatters ranges, so range queries hit every shard. A compound key, hashed user plus sorted time, gets both."
