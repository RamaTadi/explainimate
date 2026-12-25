**Data skew** means a few keys have far more rows than the rest. In Spark, it makes one task do most of the work while every other task finishes and waits.

Why care: "Most tasks finish in seconds, one runs for an hour" is the classic Spark performance question, and salting is the classic senior-level answer.

**The example.** Orders are joined to customers on `customer_id`. One customer, a huge reseller, has 900 orders; every other customer has a handful (numbers illustrative).

**Why it happens.** A join or `groupBy` needs a **shuffle**: each row goes to partition `hash(key) % N`. The same key always gives the same partition. So all 900 rows of the hot key land in **one partition**, and one **task** (one unit of work on one core) must process them alone. The stage finishes only when that **straggler** finishes; it may also spill to disk or run out of memory.

Adding executors or partitions does **not** help: the hot key still goes to a single partition.

**How you spot it.** In the Spark UI, one task's duration and input size are far above the median.

**The fixes, simplest first.**
1. **Broadcast the small side.** If customers is small, a broadcast join needs no shuffle, so no partition is overloaded.
2. **Adaptive query execution** can split a skewed join partition automatically at runtime (next lesson).
3. **Handle the hot value separately**, for example rows with a NULL key that will never match.
4. **Salting**, when both sides are large.

**Salting.** Add a random **salt** from 0 to N−1 to each big-side row. The hot key becomes N different keys, `(42, 0)` … `(42, 3)`, which hash to different partitions. Copy each small-side row N times, once per salt, so every pair still finds its match:

```python
N = 4
big = orders.withColumn("salt", (F.rand() * N).cast("int"))
salts = spark.range(N).withColumnRenamed("id", "salt")
small = customers.crossJoin(salts)
joined = big.join(small, ["customer_id", "salt"])
```

The cost: the small side grows N times. For a skewed `groupBy`, aggregate by key and salt first, then by key.

> Skew is one key with far more rows; the shuffle sends them all to one partition, so one task straggles and more executors don't help. Broadcast the small side, let AQE split it, or salt: add a random salt to the big side, replicate the other side per salt, join on key plus salt.
