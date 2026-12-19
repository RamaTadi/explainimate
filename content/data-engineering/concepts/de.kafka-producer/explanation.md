A **producer** is any program that writes events to a Kafka topic. Each event it sends has a **value** (the data) and, optionally, a **key** (a label saying what the event is about, such as a customer id).

The topic is split into partitions, so for every event the producer must pick: **which partition?**

**With a key: hash it.** A **hash function** turns any text into a number, and always gives the same number for the same text. The producer computes `hash(key) % number_of_partitions` (`%` is the remainder after dividing), which is always between 0 and the partition count minus 1.

```python
import zlib

def choose_partition(key: str, num_partitions: int) -> int:
    return zlib.crc32(key.encode()) % num_partitions   # a stable hash

for key in ["ann", "ben", "ann", "cat", "ann"]:
    print(key, "->", choose_partition(key, 3))
# ann -> 0, ben -> 2, ann -> 0, cat -> 1, ann -> 0
```

Kafka's own clients use a different hash function, but the idea is the same. Every event for `ann` lands in partition 0. Since Kafka keeps order inside a partition, **all of ann's events are read in the order they were written**. So key by the thing whose order matters, such as the customer or order.

**Without a key: spread out.** The producer sends keyless events to partitions in turn, usually a batch at a time. Load stays even, but related events get no order between them.

**Two traps interviewers like.**
- **Hot keys.** If one key, say one huge customer, is far busier than the rest, all its events hit one partition. That partition, and the one consumer reading it, becomes the bottleneck while others sit idle. Fixes include a better-spread key, or a small suffix on the busy key (losing its ordering).
- **Changing the partition count.** The formula divides by the partition count. Go from 3 to 4 and `ann` maps to partition 3 instead of 0. Her new events now go to a different partition than her old ones, so order across the change is lost. Choose the count up front, with room to grow.

> A producer writes key and value events to a topic. With a key, the partition is hash(key) mod the partition count, so the same key always lands in the same partition and keeps its order; without a key, events are spread for balance. Beware hot keys and changing the partition count.
