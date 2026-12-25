A **deployment** replaces the running version of your code with a new one. The naive way, stop every server, update, restart, means downtime. With several servers behind a **load balancer**, you can release while users keep being served. There are three common strategies.

Why care: "how do you release without downtime?" and "blue-green vs canary?" are standard interview questions.

**Rolling.** Upgrade servers one at a time:

1. Take server 1 out of the load balancer.
2. Install the new version, wait for its **health check** (a test request the load balancer sends) to pass.
3. Put it back, and move to server 2.

No extra hardware is needed. But halfway through, old and new versions serve at the same time, so they must be **compatible**: the same API and the same database layout. Rolling back means rolling through every server again, which is slow.

**Blue-green.** Keep the live environment, **blue**, running the old version. Build a complete copy, **green**, with the new version, and test it. Then switch the load balancer: all traffic moves to green at once. If something is wrong, switch back to blue. **Rollback is instant.** The cost: twice the servers during the release. The database is usually shared, so it must work with both versions.

**Canary.** Named after the canaries miners carried to detect gas early. Send a small share of real traffic, say **5%**, to the new version. Compare its error rate and response time with the old version. As good? Widen to 25%, 50%, then 100%. Worse? Send that 5% back to the old version. Only a few users ever saw the problem. Canaries catch bugs that only real traffic reveals, but they need good metrics and take longer.

| | rolling | blue-green | canary |
|---|---|---|---|
| extra hardware | none | double | a little |
| rollback | slow, roll again | instant switch | move the 5% back |
| bad release hurts | growing share | everyone, briefly | about 5% |

Teams often combine them: a canary first, then a rolling rollout, with automatic rollback when errors rise.

> Rolling upgrades servers one at a time, so versions must be compatible. Blue-green switches all traffic to a tested copy, with instant rollback but double hardware. Canary sends a small share to the new version, compares its errors, then widens or rolls back.
