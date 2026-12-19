One consumer reading a busy topic may not keep up. Kafka lets several consumers share the work by putting them in a **consumer group**: a set of consumers started with the same group name, called the **group id**.

**The one rule: each partition goes to exactly one member of the group.** Kafka hands out the partitions among the members. One member may get several partitions, but no partition is read by two members of the same group. That keeps each partition's events in order: only one reader handles them.

Take a topic with 4 partitions and a group called `billing`:

```text
1 consumer:   C1 reads P0 P1 P2 P3
2 consumers:  C1 reads P0 P1     C2 reads P2 P3
4 consumers:  each reads one partition
5 consumers:  four read one each, C5 sits idle
```

**Adding members spreads the load, up to a limit.** With 4 partitions, at most 4 members can work at once. A fifth member gets nothing to read and waits as a standby. So **the partition count caps a group's parallelism**: plan partitions for the most consumers you expect to need.

**When membership changes, partitions are reassigned.** If a member crashes or a new one joins, Kafka moves partitions between the remaining members. This is called a **rebalance**. The member that takes over a partition starts from that partition's last **committed offset** for the group, so no events are skipped, though some may be processed twice.

**Different groups are independent.** Offsets are stored per group. A second group, say `analytics`, reading the same topic gets **every** event too, at its own pace, with its own offsets. So inside one group the events are split among members, like a work queue. Across groups every group gets everything, like publish/subscribe.

```text
group billing:    events split across its members
group analytics:  also gets every event, its own offsets
```

**In practice.** Start one copy of your consumer program per machine, all with the same group id, and Kafka does the sharing. To read faster, add members up to the partition count. Beyond that, you need more partitions, not more consumers.

> A consumer group is a set of consumers with the same group id that share a topic: each partition is read by exactly one member, so extra members beyond the partition count sit idle. Offsets are kept per group, so each group gets every event independently.
