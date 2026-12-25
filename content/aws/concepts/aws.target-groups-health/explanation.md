A load balancer needs to know two things: which servers it may use, and which of them are working right now. A **target group** answers the first, **health checks** answer the second.

**Target group.** A named list of **targets**, the things that can receive requests: EC2 instances, IP addresses or Lambda functions. A rule on the load balancer says "forward these requests to target group `web`". Adding a server to the group is how you put it behind the balancer.

**Health check.** The target group also says how to test each target. On a schedule, the balancer sends every target a small request, for example:

```text
GET /health   ->  200 OK      (passed)
GET /health   ->  timeout     (failed)
```

**What happens when a target fails.** One failure is not enough, because a single slow reply could be a blip. Only after a set number of failures **in a row**, the *unhealthy threshold*, is the target marked **unhealthy**. From then on it gets **no new requests**; traffic is spread over the healthy targets, so users see no errors.

**Coming back.** The balancer keeps checking the unhealthy target. After a set number of passes in a row, the *healthy threshold*, it is put back in rotation automatically. Nobody has to touch the configuration.

```text
illustrative settings:
check every 10 s · 2 fails -> unhealthy · 3 passes -> healthy
```

The thresholds are a trade-off: lower numbers react faster, higher numbers ignore brief hiccups.

**What a good health check tests.** That the app can really serve a request, while staying cheap and fast. A check that only proves the machine is on misses a crashed app. A check that fails whenever some optional downstream service is slow can mark **every** target unhealthy at once.

An Auto Scaling group can also use these checks to replace an unhealthy server, which is covered separately.

> A target group is the list of servers a load balancer forwards to, plus a health check. After several failed checks in a row a target is marked unhealthy and gets no new traffic; after several passes it goes back into rotation automatically.
