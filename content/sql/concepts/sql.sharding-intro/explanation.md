**Sharding** splits a table's rows across several database servers. Each server, called a **shard**, holds a different share of the rows, chosen by a column called the **shard key**.

**Three ideas that sound alike.**

- **Partitioning**: one table split into pieces, all on **one** server.
- **Replication**: **full copies** of the data on several servers. Reads spread out, but every write still goes to one primary, and every server holds everything.
- **Sharding**: **different rows** on different servers. Each server stores and writes only its share, so write capacity and storage grow with the number of shards.

**A small example.** Shard `orders` by `customer_id`: customers 1 and 2 live on shard 1, customers 3 and 4 on shard 2. A routing rule (ranges of the key, or a hash of it) tells the app which shard owns a row.

```sql
-- includes the shard key: the app sends it to shard 2 only
SELECT * FROM orders WHERE customer_id = 3;

-- no shard key: sent to every shard, results merged
SELECT * FROM orders WHERE amount > 10;
```

**What gets harder.**

- Queries without the shard key must ask **every** shard and combine the answers.
- A join or transaction that touches rows on two shards needs the servers to coordinate. Many sharded systems avoid them or make them slower.
- If one key is very busy (one huge customer), its shard is overloaded: a **hot shard**.
- Adding a shard means moving rows onto it.

**They combine.** Real systems often shard, then replicate each shard for safety and reads, and partition big tables inside each shard.

**Judgment.** Shard last. First fix queries and indexes, then try a bigger server, read replicas and partitioning. Shard when one primary truly cannot take the writes or hold the data. Pick a shard key that most queries include and that spreads load evenly, such as a customer or tenant id.

> "Partitioning splits a table on one server; replication copies all data to several servers; sharding splits rows across servers by a shard key. Sharding scales writes and storage, but queries without the key hit every shard and cross-shard joins and transactions get hard, so it comes last."
