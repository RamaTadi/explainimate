**Availability** is the share of time a system is up and answering requests correctly. It is written as a percentage, and people describe it by counting the nines: 99.9% is "three nines".

Why care: "99% uptime" sounds great until you turn it into hours. Interviewers ask exactly that conversion.

A year has 365 × 24 = 8,760 hours. The allowed downtime is the missing part:

```text
availability   downtime per year
99%            3.65 days
99.9%          8.8 hours
99.99%         53 minutes
99.999%        5 minutes
```

Each extra nine divides the allowed downtime by ten. Each one is also much harder and more expensive to reach: five minutes a year is shorter than one bad deploy.

**Chains multiply down.** A request usually needs several parts in a row, for example a load balancer, an app server and a database. All of them must be up, so their availabilities multiply:

```text
0.999 × 0.999 × 0.999 ≈ 0.997   -> 99.7%, about 26 hours down a year
```

So a system is always less available than its weakest part, and every component you add to the request path lowers the total.

**Redundancy multiplies up.** Give a part a second copy that can take over, which removes it as a single point of failure. The service is now down only when both copies are down at the same time. With two copies at 99% each:

```text
down = 1% × 1% = 0.01%   -> 99.99%
```

This only holds if the copies fail **independently**. Two servers on the same power supply or in the same building tend to fail together.

Three words that interviewers like to contrast:

- **Availability**: is it up right now, as a share of time?
- **Reliability**: does it do the right thing, without errors, over time?
- **Scalability**: can it keep working as load grows, by adding resources?

> Availability is the fraction of time a system works. 99.9% means about 8.8 hours of downtime a year, and each extra nine is ten times less. Components in series multiply availability down; independent redundant copies raise it.
