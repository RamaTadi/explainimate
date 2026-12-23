**S3 replication** automatically copies objects from one bucket (the **source**) to another (the **destination**), in the background, after each write.

**Why care:** a bucket lives in one Region. If that Region has a major outage, or you must keep a copy in another country or another account, you need a second copy that stays up to date without your own code.

**Two flavours**

- **CRR** (Cross-Region Replication): the destination is in another Region. Use it for disaster recovery, lower latency for users near that Region, or a rule that data must exist in two places far apart.
- **SRR** (Same-Region Replication): the destination is in the same Region. Use it to gather logs from many buckets into one, copy production data to a test account, or keep a copy in a separate account that the source account cannot delete.

**How it works**

- Both buckets must have **versioning** on, because S3 tracks what to copy version by version.
- You add a **replication rule** to the source bucket: which objects (all, a prefix, or a tag), which destination bucket, and an IAM role that lets S3 read the source and write the destination. The destination can use a cheaper storage class or belong to another account.
- Replication is **asynchronous**: your PUT succeeds as soon as the source has the object, and the copy follows, usually within seconds to minutes. Right after a write, the destination may still be missing it or show the old version.
- Only objects written **after** the rule exists are copied. Objects already in the bucket need a separate one-off job (S3 Batch Replication).

**Deletes are special**

- A plain delete adds a delete marker in the source. By default that marker is **not** replicated, so the copy keeps serving the object.
- Deleting a specific version is **never** replicated, so a malicious or accidental permanent delete in the source cannot wipe the destination.
- A bad overwrite *is* replicated as a new version, so versioning, not replication, is what lets you roll it back.

> Replication asynchronously copies new object versions from a source bucket to a destination bucket: CRR to another Region for disaster recovery, latency or compliance, SRR within a Region for log aggregation or separate accounts. Both need versioning; existing objects need Batch Replication, and version deletes are not replicated.
