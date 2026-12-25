A **backup** is a copy of your data as it was at one moment, stored somewhere separate. **Disaster recovery** is the plan for getting the service and its data back after something goes badly wrong: a lost data centre, corrupted data, or a bad command that deletes a table.

Why care: "what are RPO and RTO?" and "replication vs backup?" are common interview questions.

**The example.** A database is backed up every 6 hours: 00:00, 06:00 and 12:00. At 14:00 someone runs a bad `DELETE` and the orders table is gone. The team restores the 12:00 backup, and the service is working again at 17:00.

- The orders written between 12:00 and 14:00 are **lost**: 2 hours of data.
- The service was **down** from 14:00 to 17:00: 3 hours.

**The two numbers.**

- **RPO** (recovery point objective): the most data you can afford to lose, measured in time. Here it turned out to be 2 hours. How often you back up sets it.
- **RTO** (recovery time objective): the longest you can afford to be down. Here it was 3 hours. How fast you can restore sets it.

They are targets the business chooses, such as "lose at most 5 minutes, be back within 1 hour". Smaller targets cost more.

**Shrinking them.** For a smaller RPO, back up more often, or keep a log of every change and replay it on top of the last backup, up to just before the mistake. This is **point-in-time recovery**. For a smaller RTO, automate the restore, keep backups small and quick to load, or keep a ready standby.

**Replication is not a backup.** A replica copies every change within seconds, so it copied the bad `DELETE` too. Replication protects you when a *machine* fails. A backup protects you when the *data* goes bad, because it lets you go back in time. You need both.

Rule of thumb: store backups separately from the database, and test a restore regularly. A backup you have never restored is a hope, not a plan.

> RPO is how much recent data I can lose, set by how often I back up; RTO is how long I can be down, set by how fast I restore. A replica is not a backup: it copies a bad delete within seconds, while a backup lets me go back to before it.
