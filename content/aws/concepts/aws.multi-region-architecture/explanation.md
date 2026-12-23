A **multi-region** design runs your app in two AWS regions, so it survives a whole region failing and can serve users on several continents from nearby. It comes in two shapes: **active-passive** and **active-active**.

Why care: "When do you need multi-region?" is a senior interview favourite. The strong answer names the trade-off: real protection, at roughly double the cost and complexity.

**Active-passive.** Region A serves everyone. Region B holds a copy of the data and a small copy of the app. **Route 53**, AWS's DNS service, uses **failover routing**: it answers with A while A's health check passes, and with B when it fails. B's database, such as an Aurora Global Database secondary, is then promoted from read-only to writer, and B's servers scale up.

**Active-active.** Both regions run full size and serve users. Route 53 **latency routing** sends each user to the nearer region. The data must accept writes in both regions, for example a **DynamoDB global table**, which copies every write both ways.

The catches interviewers probe:

```
A confirms a write → copies it to B ~1 second later   (asynchronous)
A dies mid-copy    → those last writes are lost       (RPO ≈ replication lag)
```

- **Replication is asynchronous**: a region confirms a write before copying it. So RPO (recovery point objective: data you may lose) is about the replication lag, not zero.
- **DNS answers are cached** for their TTL (time to live), so some clients keep using the dead region for a while. That adds to RTO (recovery time objective: time down).
- **Write conflicts** in active-active: two regions update the same item at once, and global tables keep the last write and drop the other. Fix it by giving each user one home region for writes, or by designing writes that never overwrite.

When is it worth it? When a region outage is unacceptable, when users worldwide need low latency, or when data must stay in a country. Otherwise, Multi-AZ in one region is usually enough.

> Active-passive keeps a replicated standby region and fails over with Route 53 health checks; active-active serves from both and must resolve write conflicts. Cross-region replication is asynchronous, so RPO is never quite zero. I choose it only when a region outage, latency or residency justifies the cost.
