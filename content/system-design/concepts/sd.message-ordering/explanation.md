A queue hands messages out in the order they arrived, but only as long as one queue feeds one reader. Once you split work across **partitions** (separate sub-queues of one topic, each read in parallel), order is guaranteed **inside** a partition, never **across** partitions.

Why care: many events only make sense in order. "Order paid" before "order created" is a bug, and "can you guarantee message order?" is a common interview question.

**The problem.** A producer (the service that sends messages) spreads three events for customer A over three partitions:

```
A1 created  -> P0
A2 paid     -> P1
A3 shipped  -> P2
```

Each partition has its own consumer (a reader that processes messages). If the P0 consumer is busy, the P1 consumer handles "paid" first, for an order that does not exist yet.

**The fix: a partition key.** The producer attaches a key to each message, here the customer id. The queue hashes the key (turns it into a number) and uses that number to pick the partition, so the same key always lands in the same partition:

```python
# the queue uses a stable hash: same key, same number, every time
partition = stable_hash(customer_id) % num_partitions
```

Now all of A's events sit in one partition, read by one consumer, in order. Customer B's events land in another partition and run in parallel. Nobody needs A and B in a particular order, because they are independent.

**The trade-off.**
- One partition gives total order but no parallelism.
- Many partitions with no key give speed but no order.
- Many partitions with a key give **order per key** and parallelism across keys.

Two things can still break order. A single very busy key overloads its one partition, because it cannot be spread. And a consumer that processes several messages from its partition at once, or pushes a failed message to the back to retry later, reorders them. Process one key's messages one at a time.

The skill an interviewer looks for is asking what truly needs order. It is almost always "per customer", "per order" or "per account", rarely the whole system.

> Order is only guaranteed within a partition. I choose a partition key for the entity that needs order, such as the customer id, so its messages share one partition and one consumer, while different keys are processed in parallel.
