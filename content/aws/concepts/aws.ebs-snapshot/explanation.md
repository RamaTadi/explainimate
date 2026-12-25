An **EBS snapshot** is a point-in-time backup of an EBS volume (the network disk attached to an EC2 instance). AWS stores it in S3 for you, so it survives even if the volume, the instance or the whole Availability Zone (AZ) is lost.

**Why care:** a volume lives in one AZ and can be deleted or corrupted by mistake. Snapshots are how you back it up, copy it to another AZ or Region, and clone a server's disk.

```python
import boto3
ec2 = boto3.client("ec2")

snap = ec2.create_snapshot(VolumeId="vol-1", Description="nightly")
# later, rebuild the disk in another AZ
ec2.create_volume(SnapshotId=snap["SnapshotId"], AvailabilityZone="us-east-1b")
```

**How it works.** A volume stores data in fixed-size chunks called **blocks**.

- The **first** snapshot copies every block that holds data. Blocks that were never written are skipped.
- Each **later** snapshot is **incremental**: it copies only blocks that changed since the previous snapshot. For the unchanged ones it keeps pointers to the copies already stored.
- So each snapshot still describes the **whole** volume. Restoring one creates a **new** volume, in any AZ of the Region, filled from its own blocks plus the shared ones.
- Deleting an old snapshot frees only blocks that no other snapshot points to. Later snapshots stay complete.

Incremental snapshots make frequent backups cheap: you pay for the changed data, not a full copy each time.

**Rules of thumb**

- Schedule snapshots (for example with AWS Backup) and expire old ones, instead of taking them by hand.
- A snapshot captures what is on the disk at that moment. Writes the app still holds in memory are not included, so for databases flush or pause writes first, or use the database's own backup feature.
- To protect against a Region-wide disaster, copy snapshots to another Region.

> An EBS snapshot is a point-in-time backup of a volume stored in S3. Snapshots are incremental, copying only changed blocks, yet each can restore the full volume as a new volume in any AZ, and deleting an old one never breaks newer ones.
