A **monolith** is one application deployed as one unit. **Microservices** split the same application into several small programs, called **services**, each deployed on its own and talking to the others over the network.

Take an online shop with users, catalog, orders and payments:

```text
monolith:       [ users | catalog | orders | payments ]  -> one database
microservices:  [users] [catalog] [orders] [payments]    each with its own database
                orders --HTTP--> payments
```

**What microservices buy you.**
- **Independent deploys.** The payments team ships a fix without rebuilding or restarting the catalog.
- **Independent scaling.** If only the catalog is busy, run five copies of the catalog service, not five copies of everything.
- **Fault isolation.** A memory leak in the catalog crashes the catalog, not checkout, as long as callers handle its absence.
- **Team ownership.** Each team owns a service end to end and can choose its own release pace.

**What they cost.**
- **Network calls instead of function calls.** A call that took microseconds inside one process now crosses the network. It is slower, and it can time out or fail, so every caller needs timeouts and retries.
- **Data is split.** Each service owns its data, so you cannot join tables across services or wrap a change to orders and payments in one database transaction.
- **Much more to operate.** Many builds, deploys, dashboards and logs. Finding why one request was slow means following it across services.

**The rule of thumb: start with a monolith.** Microservices solve an organisational problem, many teams blocking each other's releases, and a scaling problem, parts with very different load. A small team building a new product has neither, and its module boundaries are still moving. Splitting too early means paying all the costs above for benefits you don't need yet, and you often split along the wrong lines. Keep a **modular monolith** (clear module boundaries) and split out a service when a concrete pain appears.

**What interviewers listen for.** Not "microservices are modern", but the trade-off: what you would gain, what you would pay, and the signal that would make you split.

> A monolith is one deployable unit; microservices are many independently deployed services talking over the network. Microservices give independent deploys, scaling and fault isolation, but cost network failures, split data and operational overhead, so small teams should start with a monolith.
