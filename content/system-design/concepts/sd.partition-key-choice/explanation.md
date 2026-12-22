The **shard key** is the column whose value decides which shard (server) stores each row. Choosing it is the most important decision in a sharded design, because changing it later means moving all the data.

**Why care.** A bad key makes one shard do most of the work while the others sit idle. That overloaded shard, a **hot shard**, caps the whole system no matter how many shards you add.

**A good key meets two goals.**

1. It **spreads rows and load evenly** across shards.
2. It **appears in your most common queries**, so most requests touch just one shard.

**An example: an orders table on 4 shards** (illustrative numbers, 100 orders).

```
key = country       -> 70, 15, 10, 5     one country dominates: hot shard
key = order date    -> today's writes: 0, 0, 0, 100   all new rows hit one shard
key = user id       -> 26, 24, 25, 25    even
```

**Why the bad keys fail.**

- **Country** has few distinct values, and one is far more common than the rest. Every order from that country must land on the same shard.
- **Order date** looks spread out over the whole history, but every *new* order has today's date. All of today's writes land on the newest shard. Any key that always increases, such as a timestamp or an auto-increment id used on its own, behaves this way.
- **User id** has millions of values and no single user dominates. **Hashing** it, turning it into a scrambled number, also stops neighbouring ids from clustering.

**The query goal.** "Orders of user 42" includes the key, so the router sends it to one shard. "Orders placed today" does not, so it must ask every shard. If most queries are per user, user id fits.

**Checklist for a shard key.**

- many distinct values (high **cardinality**);
- no value much more common than the others;
- not always increasing;
- present in the most common queries.

Even a good key can have one extremely busy value, such as a celebrity account; handling that is its own topic (hot shards).

> "A good shard key, like user id, has many evenly used values, doesn't always increase, and matches the main query pattern, so load spreads and most queries hit one shard. Keys like country or creation date pile data or writes onto a hot shard."
