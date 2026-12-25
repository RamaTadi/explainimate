A **health check** is a small test request a load balancer sends to each server every few seconds to see if it still works. Servers that fail are taken out of use; this moving of traffic away from a failed server is **failover**.

Why care: without health checks, a load balancer keeps sending users to a dead server, and a share of all requests fail.

A typical check, sent to every server every few seconds:

```http
GET /health HTTP/1.1          <- from the load balancer

HTTP/1.1 200 OK               <- a healthy server answers quickly
```

The servers the load balancer may send user requests to are **in rotation**. The rules are simple:

- A check **fails** if the server returns an error or does not answer within the **timeout** (how long the balancer waits).
- After a few failures **in a row** (say 3), the server is marked **unhealthy** and taken out of rotation. User requests now go only to the healthy servers.
- The balancer keeps checking the unhealthy server. After a few passes in a row (say 2) it goes back into rotation.

Why "in a row"? One slow answer can be a blip. Requiring several results in a row stops a flaky server from **flapping**, jumping in and out of rotation every few seconds.

Some load balancers also watch real traffic: if requests to a server keep failing, they stop using it without waiting for the next check. This is a **passive** check; the `/health` request is an **active** one.

Two things make failover work in practice:

1. **Spare capacity.** When one of three servers is removed, the other two take its share. If they were already full, they slow down too.
2. **A meaningful check.** The `/health` handler should confirm the server can do its job, for example that it can reach its database, but stay cheap, because it runs constantly.

Detection is not instant: a server can fail just after a check, so a few requests fail before it is removed. Clients retrying those requests covers the gap.

> The load balancer sends periodic health checks to every server. After a few failures in a row it marks the server unhealthy and stops routing to it, so traffic fails over to the healthy servers; after a few passes it adds the server back.
