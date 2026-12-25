A **read** fetches data; a **write** stores or changes it. The **read/write ratio** says which one a system mostly does, and it tells you where the load lands and which tools help.

**Why care:** the same trick can be a great fix for one system and useless for another. "How does the read/write ratio change the design?" is a common early interview question.

**Two examples** (illustrative ratios):

```text
news site:       100 reads : 1 write    many people read each article
sensor platform: 1 read  : 50 writes    devices report every few seconds
```

**Read-heavy: stop most reads before the database.**
- A **cache** keeps recently read data in fast memory. The same article is read thousands of times, so most reads become cache hits and never touch the database.
- **Read replicas** are copies of the database that answer reads. One primary database takes the writes and copies them to the replicas. More replicas means more read capacity.
- Static files, like images, can be served by a CDN (content delivery network), servers near users that keep copies.

**Write-heavy: those tools do not help.** A cache cannot absorb a write: the data must still be stored. Replicas make writes more costly, because each copy must apply every write. So write-heavy systems use different tools:
- A **queue** in front of the database takes writes as fast as they arrive and smooths out bursts. Workers take them off the queue and write them in batches.
- **Sharding** splits the data by a key, such as device id, across several databases. Each one takes only part of the writes.
- Storage that is good at adding new records quickly, rather than updating old ones.

**Rule of thumb.** First find out the ratio, from your estimate or your metrics. Then put the effort where the load is: caches and replicas for reads, queues, batching and sharding for writes. Many real systems are mixed, so check the ratio per feature. A feed is read-heavy, its like counter may be write-heavy.

> I first find the read/write ratio. Read-heavy systems get caches, read replicas and a CDN so most reads skip the database. Write-heavy systems can't cache writes away, so I buffer with queues, batch writes and shard across databases.
