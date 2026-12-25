**Aurora** is a relational database built by AWS that speaks MySQL or PostgreSQL, so existing apps and drivers work unchanged. It runs inside RDS, but its design is different in one key way: it **separates compute from storage**.

**Plain RDS, for contrast.** Each instance owns its own disk. A Multi-AZ standby keeps a full second copy; every read replica keeps another, filled by copying changes over the network.

**Aurora's shared volume.** Every instance in an Aurora **cluster** reads and writes one shared **cluster volume**. The volume itself keeps **six copies** of your data spread across **three Availability Zones**, two per AZ, and grows automatically as data grows.

**Writes use a quorum.** The single **writer** instance sends each change to all six copies and treats it as committed once **four of the six** confirm. Losing a whole AZ removes only two copies, so writes carry on. A slow or broken copy does not hold up commits, and Aurora repairs it in the background.

**Replicas share the data.** You can add up to 15 **Aurora replicas**, read-only instances that read the same volume. Nothing has to be copied to them, so their lag is usually far smaller than with RDS read replicas. A **reader endpoint** spreads read connections across them; a **cluster endpoint** always points at the writer.

```text
writer   replica   replica        <- compute: instances
   \        |        /
  [ shared volume: 6 copies, 3 AZs ] <- storage
```

**Fast failover.** If the writer fails, Aurora promotes a replica. The replica already sees every committed change on the shared volume, so there is nothing to catch up on. Failover usually completes in well under a minute, and the cluster endpoint follows the new writer. Your app reconnects to the same name.

**Trade-offs.** Aurora usually costs more than a plain RDS instance, which matters for small or steady workloads. It is compatible with MySQL or PostgreSQL but not identical, so a few features differ. Choose it when you need high availability, many read replicas or fast failover.

> Aurora separates compute from storage: all instances share one volume kept as six copies across three AZs, with writes committed by a four-of-six quorum. Replicas read the same storage, so lag is small and failover is fast. It costs more than plain RDS.
