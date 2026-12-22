**Redundancy** means running more than one copy of a component, so that when one fails the service keeps going. The interesting question is what the spare copy does while nothing is broken. There are two answers.

Why care: "active-active vs active-passive?" is a common fresher question, and the honest answer includes what each one costs.

**Active-active: every copy works.** Two servers sit behind a load balancer and each takes half the requests. When server 1 dies, the load balancer's health checks notice and send everything to server 2. There is almost no gap.

The catch: server 2 must be able to carry the full load alone. If both servers normally run at 80%, the survivor would need 160% and collapses too. So each copy must keep **spare capacity**: with two copies, stay at or below about half.

**Active-passive: one works, one waits.** A **primary** serves all traffic. A **standby** receives copies of its data and listens for its **heartbeat**, a small "I am alive" message sent every second or so. The standby serves nothing.

When the heartbeats stop for long enough, the standby is **promoted**: it becomes the new primary and traffic is switched to it. This switch is called **failover**. While it happens, requests fail. The gap is usually seconds to a minute.

**Trade-offs.**

| | active-active | active-passive |
|---|---|---|
| spare hardware | all of it serves | standby sits idle |
| on failure | survivors take over at once | gap until promotion |
| shared data | copies must agree, hard | one writer, simple |

So stateless app servers usually run active-active: any copy can answer any request. A database with one writer is usually active-passive: one primary, one standby.

Rule of thumb: redundancy you have never tested is a guess. Practise failover on purpose.

> Active-active runs all copies on live traffic, so a failure is absorbed almost instantly, as long as each copy keeps spare capacity. Active-passive keeps a standby that is promoted when the primary's heartbeat stops: a short gap, idle hardware, but a single writer.
