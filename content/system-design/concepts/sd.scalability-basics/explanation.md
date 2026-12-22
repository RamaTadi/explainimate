**Load** is how much work arrives at a system: users, requests per second, or data stored. A system is **scalable** when it can handle more load by adding resources, while staying fast enough and costing roughly in step with the load. Nearly every system-design question is really asking "how will this scale?"

**What goes wrong without it.** Picture an online shop on one server that can handle about 300 requests per second (all numbers here are illustrative).

```text
load (req/s)   response time
100            75 ms
200            150 ms
280            750 ms     almost full: requests wait in line
```

Response time rises slowly, then shoots up. The reason: once the server is busy most of the time, new requests must **queue**, waiting for a free moment. The closer it gets to its limit, the longer the line. Past the limit, requests time out and fail.

**A scalable system adds capacity as load grows.** When load climbs, it brings in more servers (or bigger ones), so each server stays comfortably busy instead of overloaded. Response time stays roughly flat, and cost rises with the load, not ahead of it.

**Scalability is not the same as performance.**
- A **performance** problem: the system is slow even for one user. A page takes three seconds with nobody else on the site. The fix is making the work itself faster, such as a better database query.
- A **scalability** problem: it is fast for one user but slows down or fails as users pile up. The fix is adding capacity, or removing whatever stops you from adding it.

Scaling also applies to **data**: a database that is fine with a million rows may struggle with a billion.

**How to talk about it.** Start from numbers: expected requests per second, data size, and growth. Then explain how the design adds capacity when those numbers grow. The two basic ways, a bigger machine or more machines, are the next concept.

> Scalability is a system's ability to handle growing load by adding resources while response time stays acceptable and cost grows in step. Performance is about being fast for one user; scalability is about staying fast as load grows.
