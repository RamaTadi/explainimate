The same EC2 server can be paid for in three ways. They differ in **how long you promise to use it** and **whether AWS may take it back**.

**Why care.** Choosing the right mix is the biggest lever on an EC2 bill, and "On-Demand vs Reserved vs Spot" is a classic first-round question.

**On-Demand: full price, no promise.** You pay per second while the instance runs and nothing when it is stopped. Start and stop any time. Best for unpredictable load, short experiments, and anything whose size you don't know yet.

**Savings Plans and Reserved Instances: commit for a discount.** You promise to use AWS for 1 or 3 years and get a large discount in return.
- A **Reserved Instance** commits to a specific instance type in one region.
- A **Savings Plan** commits to a fixed amount of spend per hour, and lets that spend cover different instance types.

The catch: you pay for the commitment every hour, **even when the capacity sits idle**. Only commit to load you are sure will be there.

**Spot: spare capacity, cheapest, can be taken back.** AWS rents out its unused servers at the deepest discount. When AWS needs the capacity back, it **reclaims** your instance with a **two-minute warning**. Your software must cope with an instance vanishing.

```text
              price      commitment     can AWS take it?
On-Demand     full       none           no
Savings Plan  low        1 or 3 years   no
Spot          lowest     none           yes, 2-minute warning
```

**When Spot is a bad idea.** Anything that is harmed by sudden interruption: a single database server, a stateful service with no copy, a long job that cannot save progress and resume. **When it shines**: stateless web workers behind a load balancer, batch jobs that checkpoint, test and build machines.

**How real systems mix them.** Picture a day of traffic. The steady base that never goes away goes on a **Savings Plan**. The daily peaks are added and removed as **On-Demand**. Flexible batch work and extra stateless capacity run on **Spot**.

> On-Demand is full price with no commitment. Savings Plans and Reserved Instances give a big discount for a 1- or 3-year commitment you pay even when idle. Spot is cheapest but can be reclaimed with two minutes' notice, so use it only for interruptible work.
