**AWS Backup** is one managed service that backs up many AWS services, such as EBS disks, RDS databases, DynamoDB tables and S3 buckets, under one policy.

Why care: without it, each service is backed up its own way, by scripts and settings that drift. Then nobody can say for sure what is protected. "How do you back up many services consistently?" is a common interview question.

The moving parts:

- **Backup plan**: the rules. *When* to back up and *how long* to keep each backup. How often you back up sets your RPO (recovery point objective: how much data you can afford to lose).
- **Resource selection by tag**: a **tag** is a `key=value` label you put on a resource. The plan picks every resource with, say, `backup=daily`. New resources with the tag are included automatically; an untagged one is silently skipped.
- **Backup vault**: the container where backups are stored.
- **Recovery point**: one saved backup, the data as it was at that moment.

A plan, written as plain rules:

```
plan "daily":
  run:          every day at 02:00
  keep:         35 days, then delete
  select:       tag backup=daily
  copy to:      a vault in another region
```

Every night, each selected resource gets a new recovery point in the vault, and points older than 35 days are deleted.

Two protections matter in interviews:

- **Copy elsewhere.** Copy recovery points to a vault in another region or another AWS account. Then losing a region, or an attacker controlling one account, doesn't take the backups too.
- **Vault lock.** A locked vault stops anyone, even an administrator, from deleting recovery points before their retention ends.

To recover, you pick a recovery point and restore it, usually as a new resource, such as a new database. **Test restores regularly**: a backup you have never restored is only a hope, and the restore time is your real RTO (recovery time objective: how long you are down).

> I use one AWS Backup plan that selects resources by tag, stores recovery points in a vault with a retention rule, copies them to another region or account, and locks the vault. Then I test restores to prove RPO and RTO.
