A **connection pool** keeps a few database connections open and lets requests borrow and return them, instead of opening a new connection for every request.

**Why care:** opening connections is a hidden cost in almost every web app. Too many of them can take a database down during a traffic spike.

**What a connection costs.** A **connection** is an open link between your app and the database. Opening one takes several network round trips: connect, then log in, and only then can a query run. Every open connection also uses memory on the database server, which allows only a limited number of them.

Without a pool, every request pays this cost:

```text
connect -> log in -> query -> close      (only the query is real work)
```

Under load, hundreds of requests open hundreds of connections. The database spends its effort on setup and starts refusing new connections once it hits its limit.

**How a pool works.**

1. When the app starts, the pool opens a few connections, say three, and keeps them open.
2. A request **borrows** an idle connection and runs its query at once: no connect, no login.
3. When it finishes, it **returns** the connection. It is not closed; the next request reuses it.
4. If all connections are busy, new requests **wait in line** until one is returned. If one waits too long, it fails with a **timeout** error instead of overloading the database.

In Python, using the `psycopg_pool` library:

```python
from psycopg_pool import ConnectionPool

pool = ConnectionPool(db_url, max_size=3)

def handle(request):
    # borrow; it is returned when the block ends
    with pool.connection() as conn:
        return conn.execute(QUERY).fetchall()
```

The `with` block makes sure the connection always goes back, even if the query fails.

**Sizing.** Each app server has its own pool, so add them up: number of servers × pool size must stay below the database's connection limit. A bigger pool is not automatically faster, because the database can only run so many queries at the same time.

> A connection pool keeps a few open database connections that requests borrow and return. It skips the connect-and-login cost on every request and caps how many connections hit the database; when all are busy, requests wait or time out.
