Most apps read far more than they write: a shop shows products thousands of times for every order. When one database is overloaded by reads, RDS can add **read replicas**: extra copies of the database that answer read-only queries.

**How it works.** Every write still goes to the **primary**. The primary records each change and ships it to each replica, which replays it. Each replica has **its own endpoint** (hostname), so your code decides where each query goes: writes to the primary, reads to a replica. A connection pool or proxy can do the routing for you.

**Asynchronous means lag.** The primary does not wait for the replicas. It commits, answers your app, and sends the change afterwards. This is **asynchronous replication**: writes stay fast, but a replica is always slightly behind the primary. That delay is called **replica lag**. It is usually small, and it grows when the replica is overloaded.

```text
12:00:00.000  user saves new name "Asha"   -> primary (committed)
12:00:00.050  user reloads profile          -> replica: still the old name
12:00:00.400  replica applies the change    -> now shows "Asha"
```

**Living with lag.**
- Read **your own recent writes from the primary**: right after a user saves something, show it from the primary.
- Send reads that can be a little stale, such as product lists and search results, to replicas.
- Watch the replica-lag metric and alert when it grows.

**Other uses.** A replica can live in **another region**, close to distant users or as a disaster copy. A replica can be **promoted** into an independent, writable database. But because copying is asynchronous, the newest writes may be missing after a promotion.

**Replicas vs Multi-AZ.** They solve different problems. A Multi-AZ standby is synchronous, serves no reads and takes over automatically: it is for **availability**. Read replicas are asynchronous, serve reads and are promoted by you: they are for **read scaling**. Production systems often use both.

> Read replicas are asynchronous, read-only copies with their own endpoints. They scale reads, can sit in other regions and can be promoted, but they lag, so read-your-own-writes must hit the primary. Multi-AZ is for availability; replicas are for read scaling.
