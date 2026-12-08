A **connection** is a logged-in session between your app and the database; every query travels over one. A **connection pool** keeps a few connections open all the time and lends them out, instead of each request opening its own.

**Why care.** Opening a connection is slow work: a network handshake, a login check, and the database setting up a worker with its own memory for that session. Databases also allow only a limited number of connections at once. An app that opens a connection per request pays that cost every time, and under load it can swamp the database.

**How a pool works.**

1. At start-up the pool opens, say, 3 connections and keeps them open.
2. A request **borrows** a free connection, runs its queries, and **returns** it. A whole transaction stays on the one connection it borrowed.
3. The next request reuses the same connection: no new handshake, no new login.
4. If all 3 are borrowed, new requests **wait** in a queue until one comes back, or fail after a timeout. The database never sees more than 3 connections.

```python
conn = pool.acquire()        # borrow
try:
    conn.execute("BEGIN")
    conn.execute("UPDATE orders SET amount = 35.00 WHERE id = 101")
    conn.execute("COMMIT")
finally:
    pool.release(conn)       # always give it back
```

(`pool.acquire` and `pool.release` stand for whatever your driver calls them.)

**What goes wrong.**

- A **leak**: code borrows a connection and never returns it, often on an error path. Each leak shrinks the pool, until every request waits forever. The `finally` above prevents it.
- Holding a connection while doing slow work that does not need the database, such as calling another service in the middle of a transaction. The connection sits idle but unavailable.

**Judgment.** A bigger pool is not automatically faster. The database can only run so many queries at once; past that, extra connections just compete for the same CPU and disks. Size the pool to what the database handles well, keep transactions short, and watch how long requests wait for a connection.

> "A connection pool keeps a few database connections open and lends them out. Requests borrow, run their queries, and return, so nobody pays to open a new connection and the database sees a bounded number. When all are busy, requests wait; leaks and long transactions drain the pool."
