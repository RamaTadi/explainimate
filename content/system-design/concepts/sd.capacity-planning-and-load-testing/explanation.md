**Capacity planning** answers "how many servers do we need?" **Load testing** gives the number it depends on: how much traffic one server really handles before it gets too slow.

**Why care:** guess too low and the site falls over at the busiest hour. Guess too high and you pay for idle machines. Interviewers ask "how do you decide how many servers you need?" to see whether you measure instead of guessing.

**Step 1: know the peak.** An estimate gives the expected load at the busiest hour, say **4,000 requests per second**.

**Step 2: load-test one server.** A load-testing tool sends traffic to one server at a steadily rising rate while you record p99 latency, the time 99% of requests beat. Illustrative result:

```text
requests/s   p99 latency
  200           62 ms
  500          100 ms
  750          200 ms   <- our target: p99 under 200 ms
  900          500 ms
  950         1000 ms   <- falling over
```

**Why the curve bends.** At low load each request is served at once. As arrivals approach the rate the server can finish them, requests start to **queue**, waiting in line behind each other. The line grows fast, so latency is flat for a long time and then shoots up. That turning point is called the **knee**.

**Step 3: add headroom.** This server meets the target up to 750 requests per second, but do not plan to run there. Keep **headroom**, spare capacity, for sudden spikes, slow dependencies and the minutes before autoscaling adds servers. Plan for about 500 requests per second per server.

**Step 4: divide and add a spare.**

```text
4,000 / 500 = 8 servers
+ 1 spare so one failure or deploy doesn't overload the rest = 9
```

**Keep it true.** Test in a setup like production, with realistic requests, because a test that only hits a cached page lies. Re-run the test after big code or traffic changes. Set autoscaling to add servers well before the knee.

> I take the expected peak, load-test one server with rising traffic until p99 bends past our target, plan each server below that knee with headroom, divide the peak by that number and add a spare, then re-test as the system changes.
