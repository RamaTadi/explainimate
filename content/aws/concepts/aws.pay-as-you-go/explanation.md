**Pay-as-you-go** means you pay for cloud capacity only while you use it, metered by the second, the hour or the request. **Elasticity** means that capacity grows and shrinks automatically to follow demand.

Why care: together they explain the classic interview line "the cloud is cheaper for spiky workloads", and the "scalability vs elasticity" question.

**The example.** A shop's traffic is quiet at night and peaks every evening. Say it needs 2 servers at 3 a.m. and 16 at 6 p.m. (illustrative numbers).

- **Fixed capacity sized for the peak:** run 16 servers all day. That is 16 × 24 = 384 server-hours, and more than half of them sit idle at night, still paid for.
- **Fixed capacity sized for the average:** run 10 servers. Now the evening peak needs more than you have, and customers are turned away.
- **Elastic capacity:** add servers as traffic rises and remove them as it falls. Over the same day you pay for 175 server-hours, and the peak is still covered.

```
hour:     3 a.m.  noon  6 p.m.
needed:     2      10     16
fixed:     16      16     16   ← paid all day
elastic:    2      10     16   ← bill follows usage
```

**Why it works.** On your own hardware, a server you bought costs the same whether it is busy or idle, so you must guess capacity in advance. In the cloud, a server you stop is a server you stop paying for. Elasticity turns that into an automatic loop: watch the load, add capacity when it is high, remove it when it is low.

**Scalability vs elasticity.** **Scalability** means a system *can* grow to handle more load, by adding servers or using bigger ones. Elasticity is stronger: it grows *and shrinks* automatically, matching demand over time. A system can be scalable but not elastic if someone must add servers by hand and never removes them.

**The trade-off.** For load that is flat and runs all year, pay-as-you-go is not always cheapest: providers give discounts if you commit to a fixed amount of usage in advance. Pay-as-you-go shines when demand is spiky, seasonal or unknown.

> Pay-as-you-go means paying only for what you use. With elasticity, capacity follows demand up and down, so a spiky workload stops paying for idle peak capacity. Scalability is the ability to grow; elasticity is growing and shrinking automatically.
