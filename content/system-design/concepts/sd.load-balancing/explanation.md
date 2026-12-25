A **load-balancing algorithm** is the rule a load balancer follows to choose which server gets the next request. Different rules spread the same traffic very differently.

Why care: the wrong rule can pile work onto one server while others sit idle, so some users get slow pages even though you have spare capacity.

Take three servers. Server C is busy with slow report requests: it has 4 **open connections** (requests it is still working on), A has 1, B has 0. Ten new requests arrive.

```text
round robin        A B C A B C A B C A   ->  open: A 5, B 3, C 7
least connections  B A B A B A B A B C   ->  open: A 5, B 5, C 5
```

**Round robin** gives servers requests in turn. It is simple and works well when every request costs about the same. But it never looks at how busy a server is, so the already busy server C ends up with the most work.

**Least connections** sends each request to the server with the fewest open connections right now. The load balancer keeps a count per server: +1 when it forwards a request, −1 when the response finishes. Idle servers get topped up first, so slow requests no longer pile up in one place.

**IP hash** turns the client's IP address (its network address) into a number with a hash function, then takes it modulo the number of servers. The same client always lands on the same server, which helps when that server keeps data for the client. The cost: a very busy client makes its server hot, and changing the number of servers moves most clients to a new server.

There are variants. **Weighted** round robin gives a bigger server a bigger share. **Random of two** picks two servers at random and uses the less busy one.

Rule of thumb: use least connections when request costs vary, round robin when they don't, and a hash only when a client must keep coming back to one server.

> Round robin rotates through servers and suits equal-cost requests. Least connections sends each request to the server with the fewest active requests, so it handles slow requests. IP hash pins each client to one server, at the cost of uneven load.
