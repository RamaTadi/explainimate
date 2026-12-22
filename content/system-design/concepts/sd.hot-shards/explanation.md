A **hot shard** is a shard that gets far more traffic than the others, so it is overloaded while the rest sit mostly idle. The uneven traffic is called **skew**.

**Why care.** A sharded system is only as fast as its busiest shard. One hot shard can slow down or take down a feature even though the system as a whole has plenty of spare capacity.

**A small example.** A social app shards posts by a hashed key: the router turns each key into a number, and that number picks the shard. With millions of ordinary users, load spreads evenly. Then a celebrity posts, and millions of likes all target one key, `celeb`. Every one of them goes to the same shard.

**Why more shards do not help.** Sharding spreads **different** keys over servers. All requests for the **same** key go to the same shard, however many shards there are. Even a good shard key, like user id, can have a few extreme values.

**The fix: salting.** Split the hot key into several sub-keys by adding a small suffix, picked at random on each write:

```python
import random
key = f"celeb#{random.randrange(4)}"   # celeb#0 .. celeb#3
# each sub-key hashes to a different shard, so writes spread out
```

The price is paid on reads. To show the like count, the app must read all four sub-keys and add the parts together. So salt only the keys you know are hot, not everything.

**Other tools.**

- **Cache hot reads.** If the problem is reads, such as millions of people viewing one post, serve it from a cache in front of the database so the shard is barely touched.
- **Give a giant key its own shard**, or split the hot shard into smaller ones.
- **Measure first.** Track traffic per key so you know which keys are hot before changing the design.

> "A hot shard comes from skew: one key, like a celebrity's post, gets far more traffic than others. Adding shards doesn't help because a key always lives on one shard. Salt the hot key into sub-keys spread across shards and combine them on read, and cache hot reads."
