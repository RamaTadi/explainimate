**Sharding** splits one big table's rows across several database servers. Each server, called a **shard**, holds a different part of the rows.

**Why care.** One server has a limited disk and can only accept so many writes per second. Read replicas do not help here, because every replica still stores every row and every write still goes to one leader. Sharding is how a database grows past one machine.

**A small example.** A `users` table is split by user id:

```
shard A: users 1–4      shard B: users 5–8      shard C: users 9–12

get user 7       -> router -> shard B only
update user 11   -> router -> shard C only
```

**How it works.**

- The **shard key** is the column that decides where a row lives, here the user id.
- A rule maps each key to a shard, for example ranges of ids, as here.
- A **router**, a small layer in front of the shards or a library inside the app, applies the rule. A request that includes the shard key goes to exactly one shard; the others do no work.

Each shard stores and writes only its share of the rows, so adding shards adds storage and write capacity.

**Sharding vs replication.** **Replication** puts full **copies** of the data on several servers: good for spreading reads and surviving a crash. **Sharding** **divides** the data: good for storage and writes. Real systems do both: each shard has its own replicas.

**Sharding vs partitioning.** **Partitioning** is the general word for splitting data into parts. Sharding means those parts live on **different servers**. Many people use the two words loosely.

**What gets harder.**

- A query without the shard key, such as "all users named Sam", must be sent to **every** shard and the answers merged.
- Joins and transactions that touch rows on two shards need the servers to coordinate.
- Choosing the shard key well matters: a bad key piles data on one shard.

So shard only when one server truly cannot cope; first try indexes, caching, a bigger machine and read replicas.

> "Sharding splits a table's rows across servers by a shard key, so storage and writes scale out; a router sends each request to the shard that owns its key. Replication copies data, sharding divides it, and queries without the key must hit every shard."
