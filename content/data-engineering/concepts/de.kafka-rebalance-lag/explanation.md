**Consumer lag** is how far a consumer group is behind the newest data. A **rebalance** is the group handing out its partitions again when its members change. The two are linked: every rebalance makes lag jump.

Why care: lag is the first number to check when "the dashboard is stale", and rebalances are the usual reason it spikes.

**Lag, per partition.** The log end offset is the offset the next new message will get. The committed offset is the next message the group will read. Lag is the difference:

```text
partition 0: end offset 1,250   committed 1,200   lag 50
partition 1: end offset   980   committed   978   lag  2
group lag = 52 (the sum)
```

Small, steady lag is healthy. Lag that keeps growing means consumers process slower than producers write. Results get staler, and if lag outlasts the topic's retention, messages are deleted before anyone reads them. Alert on growing lag, not on one high reading.

**What triggers a rebalance.** The group's partitions are reassigned whenever:

- a consumer joins, for example you scale from 2 to 3 instances;
- a consumer leaves, or is judged dead because it stopped sending **heartbeats**, small "I am alive" signals, or took too long between reads;
- the topic gains partitions.

**What a rebalance costs.** Partitions that move to a new owner are paused while the group agrees on the new assignment, so their lag rises. The new owner resumes from the committed offset, so work done after the last commit is done again: duplicates, under at-least-once. Afterwards, with more consumers sharing the work, lag falls. Adding consumers only helps up to one consumer per partition; extras sit idle.

**The rebalance storm.** A consumer takes too long on a big batch, misses its deadline and is kicked out: rebalance. It comes back: rebalance again. The group spends its time reshuffling and lag climbs. Fixes: process smaller batches per read, set the time limit to fit the real work, commit regularly, and use cooperative rebalancing, which moves only the partitions that must move instead of pausing everyone.

> Lag is the newest offset minus the committed offset, per partition; growing lag means consumers can't keep up. A rebalance reassigns partitions when members join, leave or time out; moved partitions pause, so lag spikes, and slow processing that misses deadlines causes repeated rebalances.
