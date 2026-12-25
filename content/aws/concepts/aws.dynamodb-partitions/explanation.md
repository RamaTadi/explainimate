DynamoDB stores a table across many **partitions**, and each partition can serve only so many requests per second. If one partition key value gets most of the traffic, its partition throttles while the others sit idle, even though the table as a whole has room.

**Why care:** "Why is my table throttling when it has spare capacity?" is the classic senior DynamoDB question. The answer is almost always key design.

**The mechanism.** DynamoDB hashes each item's partition key to pick its partition. Each partition has its own ceiling, about **1,000 write units and 3,000 read units per second**. The table's total capacity is shared out across partitions, but no single partition can go beyond its own ceiling.

**How a key gets hot.** A voting app uses `song_id` as the partition key. One song goes viral: 1,500 votes a second, all for `song_7`. Every vote hashes to the same partition. It serves its 1,000 and **throttles** (refuses) the rest, while three other partitions idle.

Typical hot keys: one celebrity user, today's date, a status with three values, a single global counter.

**What DynamoDB does for you.** It moves unused capacity to busy partitions and can split a busy partition in two. That helps uneven traffic, but traffic for one hot key value is still bounded by what one partition can serve.

**Fix 1: better keys.** Choose a partition key with many distinct values used evenly: user id, order id, device id. Start from the access patterns and check that no single value carries a big share of traffic.

**Fix 2: write sharding.** If one logical key truly is that hot, split it. Write each vote to `song_7-0` … `song_7-9`, picking the suffix at random. Ten key values hash to different partitions, so writes spread out. The price: to read the total, query all ten and add them up.

**How to verify.** CloudWatch (AWS's metrics service) shows throttled requests, and its contributor insights view lists the most used keys.

> Each partition has its own throughput ceiling, so a skewed partition key throttles one partition while the table has spare capacity. Fix it with high-cardinality, evenly used keys, or write sharding: suffix the hot key across partitions and combine on read.
