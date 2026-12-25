**Delivery semantics** say what a crash can do to a message: lose it, or make it run twice. There are three levels: **at-most-once**, **at-least-once** and exactly-once.

Why care: every queue-based design picks one. The choice decides whether a failure means missing work or repeated work.

**The key moving part: the ack.** A queue hands a message to a consumer. When the consumer is done, it sends an **acknowledgement (ack)**, "done, delete it". The queue deletes a message only after its ack. A message that is not acked within a timeout is delivered again.

So everything depends on **when the consumer acks**:

```python
# at-most-once: ack, then process
msg = queue.receive()
queue.ack(msg)        # crash after this line: msg is gone, work never done
send_invoice(msg)

# at-least-once: process, then ack
msg = queue.receive()
send_invoice(msg)     # crash after this line: msg comes back, invoice sent twice
queue.ack(msg)
```

**At-most-once.** Ack first. A crash during the work loses the message. It never runs twice. Fine for data you can afford to drop, like frequent metric samples.

**At-least-once.** Ack after the work. A crash between the work and the ack means the queue never heard "done", so it redelivers. Nothing is lost, but duplicates happen. This is the usual default.

**Exactly-once.** Delivering each message exactly once is not possible over a network. After a lost ack, the queue cannot know whether the work happened, and the consumer cannot make "do the work" and "tell the queue" a single step. What you can build is an exactly-once **effect**:

- deliver at least once, so nothing is lost, and
- make the consumer **idempotent**, so a repeat changes nothing. For example, it records "invoice 7 sent" and skips m7 if it sees it again.

Some brokers advertise exactly-once. It applies inside the broker; once your consumer writes to an outside system such as a database or an email service, deduplication there is still your job.

**Choosing.** Ask what a lost message costs and what a duplicate costs. Losing a metric is cheap; sending an invoice twice is not.

> Ack before processing and a crash loses the message: at-most-once. Ack after processing and a crash causes a redelivery: at-least-once. Exactly-once delivery isn't possible, so exactly-once effects come from at-least-once delivery plus an idempotent consumer.
