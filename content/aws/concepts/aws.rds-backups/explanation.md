At 14:32 on Wednesday a bad deploy deletes half the `orders` table. A Multi-AZ standby cannot help: it copied the delete within milliseconds. You need a **backup**, a copy of the data from before the mistake. RDS gives you two kinds.

**Automated backups.** Once a day, in a time window you choose, RDS takes a **snapshot**: a copy of the database's whole storage at that moment. The first is a full copy; later ones only store what changed. In addition, RDS keeps saving the **transaction log**, the database's running record of every change, every few minutes.

Together they allow a **point-in-time restore**: you name a moment, say Wednesday 14:32:09, and RDS takes the last snapshot before it and replays the log up to that second.

```text
Wed 03:00 snapshot  +  replay log 03:00 -> 14:32:09  =  data as of 14:32:09
```

You keep automated backups for a **retention period** you choose, up to 35 days. Older ones expire on their own. By default they are deleted with the database.

**Manual snapshots.** You take one whenever you want, for example right before a risky migration. It is kept **until you delete it**, even after the database itself is deleted, and it can be copied to another region or account as a disaster copy. It restores to exactly the moment it was taken, not to any second.

**A restore makes a new database.** Restoring never overwrites the running database. It creates a **new instance with a new endpoint**. You then point the app at it, or copy the missing rows back into the original. Plan for that switch in your recovery steps.

| | automated backups | manual snapshot |
|---|---|---|
| taken | daily, plus the log | when you ask |
| restore to | any second in retention | that exact moment |
| kept | up to 35 days | until you delete it |

**Rule of thumb.** Keep automated backups on for every production database. Take a manual snapshot before risky changes and before deleting a database. Test a restore now and then: a backup you have never restored is only a hope.

> Automated backups are a daily snapshot plus the transaction log, giving point-in-time restore to any second within up to 35 days. Manual snapshots are kept until deleted and survive the database. Every restore creates a new instance with a new endpoint.
