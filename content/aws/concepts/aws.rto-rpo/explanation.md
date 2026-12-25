**RTO and RPO** are two numbers that say how bad a disaster is allowed to be: how much data you may lose, and how long you may be down.

Why care: every backup and disaster-recovery design on AWS is chosen to meet these two targets. Interviewers ask "RTO vs RPO?" to see whether you can turn a business need into a design.

A small timeline:

```
00:00  snapshot taken
04:00  snapshot taken
06:00  disaster: the database's disk is lost
09:00  04:00 snapshot restored, app back up
```

A **snapshot** is a saved copy of the data at one moment.

- **RPO** (recovery point objective) is the most data you can afford to lose, measured *back* from the disaster to the last good copy. Here: 04:00 to 06:00, so **2 hours of data lost**.
- **RTO** (recovery time objective) is the longest you can afford to be down, measured *forward* from the disaster until users are served again. Here: 06:00 to 09:00, so **3 hours down**.

The business sets both targets per system, from what loss and downtime would cost. Card payments may need an RPO of seconds and an RTO of minutes. A monthly report can lose a day and wait a day.

What moves each number:

- **RPO depends on how often you copy data.** Take snapshots more often, or copy every change live to a replica in another Availability Zone (AZ) or region, and less data is lost.
- **RTO depends on how fast you can recover.** Automate the restore, or keep a standby copy already running so you only switch traffic to it.

Each step down costs more: more frequent copies, more running servers. So you pick the cheapest design that still meets the targets, not the smallest numbers possible.

> RPO is how much data I can lose, measured back from the disaster to my last good copy; RTO is how long I can be down, measured forward. Copy frequency drives RPO, recovery speed drives RTO, and lower targets cost more.
