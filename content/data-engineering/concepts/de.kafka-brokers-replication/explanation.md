Kafka runs on several servers at once. Each server is called a **broker**, and the group of brokers is the **cluster**. The partitions of every topic are spread over the brokers. But a server can die. How does Kafka avoid losing its events?

**By keeping copies.** Each partition is stored on several brokers. The number of copies is the **replication factor**. A common choice is 3: every partition lives on three different brokers, and each copy is called a **replica**.

**One copy leads, the others follow.**
- The **leader** replica handles the partition's traffic: producers write to it and, normally, consumers read from it.
- The **followers** keep fetching new events from the leader and appending them to their own copy. They are hot backups.

```text
partition 0, replication factor 3
broker 1: leader     e0 e1 e2 e3
broker 2: follower   e0 e1 e2 e3   in sync
broker 3: follower   e0 e1         behind
```

**The ISR: who is caught up.** A follower can fall behind, for example if its broker is slow. Kafka tracks the **ISR**, the in-sync replicas: the leader plus every follower that has kept up recently. Above, the ISR is brokers 1 and 2. Broker 3 drops out of the ISR, and rejoins once it catches up.

**When the leader dies.** Kafka picks a new leader for the partition, and it picks it **from the ISR**, because those copies have all the confirmed events. Broker 2 becomes leader and clients switch to it. Broker 3 is not chosen: it is missing e2 and e3.

**How the producer knows a write is safe.** A producer setting, `acks`, says when the leader may reply "stored":
- `acks=all`: only after **every replica in the ISR** has the event. Any new leader from the ISR then has it too, so acknowledged events survive a leader crash.
- `acks=1`: as soon as the leader has it. Faster, but if the leader dies before the followers copy the event, it is lost.

Teams pair `acks=all` with a minimum ISR size, often 2, so the cluster refuses writes rather than keep them on a single copy.

> A broker is one Kafka server. Each partition is replicated to several brokers: one leader takes the writes and followers copy it. The ISR is the set of caught-up replicas; when a leader fails, an ISR member takes over, and with `acks=all` acknowledged events are not lost.
