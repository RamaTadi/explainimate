Your EC2 instance runs on a real computer in a **rack**: a tall cabinet of servers sharing power and a network switch. Normally EC2 places instances wherever it has room. A **placement group** lets you say how a group of instances should be placed relative to each other.

**Why care.** It is a direct trade-off between **speed** and **failure isolation**, which is exactly what interviewers probe with "cluster vs spread".

**Cluster: pack them close.** All instances go on nearby hardware inside one Availability Zone (AZ, one data-centre site in a region).
- Gain: the lowest latency (delay) and the highest bandwidth between them. Good for tightly coupled jobs, such as scientific computing where machines exchange data constantly.
- Cost: they share hardware, so **one rack failure can take many of them down at once**. A big cluster can also fail to launch if there isn't enough room close together.

**Spread: one per rack.** Each instance goes on a different rack with its own power and network.
- Gain: one hardware failure takes out **at most one** instance.
- Cost: only a small number of instances per AZ (seven). Good for a handful of critical servers, such as a primary database server and its standby.

**Partition: groups of racks.** For large fleets. Instances are split into **partitions**, and each partition uses its own set of racks. A failure stays inside one partition. Big distributed systems such as Kafka or Cassandra use it: they keep each copy of the data in a different partition, so losing a partition never loses all copies.

```text
cluster    [A B C D] [   ] [   ] [   ]      fast, fails together
spread     [A] [B] [C] [D]                  isolated, few instances
partition  [P1 racks] [P2 racks] [P3 racks] isolated groups, large fleets
```

**How to choose.**
- Need raw network speed between machines: **cluster**.
- A few instances that must not fail together: **spread**.
- A large replicated system that knows about partitions: **partition**.
- Most web apps: no placement group at all; spread across AZs instead.

> A placement group controls how EC2 places instances on hardware. Cluster packs them in one AZ for low latency but they can fail together; spread puts each on a separate rack so one failure hits one instance; partition isolates groups of racks for large replicated systems.
