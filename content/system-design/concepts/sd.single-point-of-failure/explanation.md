A **single point of failure** (SPOF) is any one part of a system whose failure stops the **whole** system. Everything depends on it, and nothing can take its place.

**Finding one.** Follow a request through the design and ask of every box: *"If this one dies, does everything stop?"* Take a common setup:

```text
users -> load balancer -> app server 1 \
                       -> app server 2  -> database
                       -> app server 3 /
```

- **An app server dies:** no problem. The load balancer (the component that spreads requests across servers) sends traffic to the other two. The app tier has **redundancy**: spare copies that can do the same job.
- **The database dies:** every request needs it, so the whole site is down. The single database is a SPOF.
- **The load balancer dies:** every request passes through it, so it is a SPOF too.

**Removing one: add a second copy that can take over.**
- **Database:** keep a standby copy that receives every change, called a **replica**. If the main database fails, the standby is promoted and takes over.
- **Load balancer:** run two. If the active one fails, the standby takes over its address.

A copy only helps if something **notices the failure and switches over**. That switch must be automatic and tested, or the spare just sits there during an outage.

**Hidden SPOFs.** Not all of them are boxes on the diagram: one data centre, one network link, one domain-name provider, a shared configuration file, even one engineer who alone knows how to restart something.

**It is a trade-off.** Every extra copy costs money and adds complexity. Remove the SPOFs whose failure would hurt most, such as the database behind every request, before worrying about rare ones.

**Why scaling out helps.** A single big machine (vertical scaling) is itself a SPOF. Several equal machines (horizontal scaling) remove it, which is why scaling out improves both capacity and reliability.

> A single point of failure is one component whose failure stops the whole system. Find them by asking "if this dies, does everything stop?" for each part, then remove them with redundancy: a second copy plus automatic, tested switch-over.
