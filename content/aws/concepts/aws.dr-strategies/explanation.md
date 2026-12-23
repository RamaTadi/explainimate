A **disaster recovery (DR) strategy** decides how much of your app you keep ready in a second AWS region, so you can recover if your main region fails.

Why care: "pilot light vs warm standby?" is a classic interview question. The real skill is matching a strategy to a business's RTO (recovery time objective: how long you may be down) and RPO (recovery point objective: how much data you may lose).

The four strategies form a ladder. Each rung keeps more running in the recovery region:

```
strategy          kept running in region B        RTO          RPO
backup & restore  backups only                    hours        hours
pilot light       live database copy, servers off tens of min  minutes
warm standby      whole app running, small        minutes      seconds
multi-site        whole app, full size, serving   near zero    near zero
```

(Typical ranges, not guarantees.)

- **Backup and restore**: copy backups to region B. After a disaster, build the servers and database there and restore the data. Cheapest, slowest.
- **Pilot light**: the data is copied live to a database in region B, but servers are switched off. Like a gas heater's small flame, the core is lit, so you can start everything else quickly.
- **Warm standby**: a full, working copy of the app runs in region B at a small size. It can serve requests right away; you scale it up and switch traffic over.
- **Multi-site active/active**: both regions run at full size and serve real users. If one fails, the other takes all the traffic.

The difference that interviewers probe: in pilot light the servers are **off**, so it cannot serve anything until you start them. In warm standby everything is **already running**, just small.

Climbing the ladder, cost goes up and recovery time goes down. So you start from the business targets and pick the **cheapest rung that meets both**. If the target is RTO 1 hour and RPO 5 minutes, pilot light fits; paying for a second full site would waste money. Whatever you pick, test the failover regularly.

> The four DR strategies trade cost for recovery speed: backup and restore, pilot light (live data, servers off), warm standby (everything running small) and multi-site active/active. I choose the cheapest one that meets the system's RTO and RPO.
