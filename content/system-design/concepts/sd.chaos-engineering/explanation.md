**Chaos engineering** means breaking parts of your own system on purpose, in a controlled experiment, to check that it survives the way you designed it to. You add redundancy and failover so that one failure does not take you down. Chaos engineering is how you find out whether that is true before a real outage tests it for you.

Why care: "how do you know your failover really works?" is a common senior question. "We designed it to" is not an answer.

**The experiment, step by step.** Say a checkout service runs on three servers behind a load balancer.

1. **Define the steady state**: a number that shows the system is healthy *for users*, such as "the share of checkouts that succeed". Not internal signals like CPU.
2. **State a hypothesis**, a prediction that could turn out false: "If one server dies, at least 99.5% of checkouts still succeed" (illustrative numbers).
3. **Limit the blast radius**, meaning how much can be hurt. Start in a test environment, or with one server and a small share of real traffic. Set an **abort condition**: if success falls below 99%, stop at once and restore.
4. **Inject the failure**: kill server 2.
5. **Compare** the metric with the steady state.

**Two possible results.** The hypothesis holds: a small dip, then back to normal, so confidence grows and you can widen the scope. Or it fails. Say success falls to 92%, because clients retry and pile onto the two survivors, which had no spare capacity. You abort, and you have found a real weakness *cheaply*. Fix it, for example add capacity and cap retries, then run the experiment again.

**Game days.** A **game day** is a scheduled session where the team rehearses a bigger failure together, such as failing over the database. It tests the people as well as the system. Do the alerts fire? Is the runbook, the written recovery procedure, correct? Does everyone know their role?

Rule of thumb: run experiments regularly. Systems change, and failover that worked last quarter can quietly break.

> I'd prove failover with a chaos experiment: define a user-facing steady-state metric, hypothesise it holds when one server dies, limit the blast radius with an abort condition, inject the failure and compare. A failed hypothesis is a weakness found cheaply; I fix it and rerun.
