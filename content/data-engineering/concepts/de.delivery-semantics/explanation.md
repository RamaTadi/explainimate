**Delivery semantics** describe what a failure can do to a message: can it be lost, or can it be handled twice? There are three levels: **at-most-once**, **at-least-once** and exactly-once.

Why care: every pipeline picks one, and the choice decides whether a crash leaves you with missing rows or duplicate rows.

**The root problem: a lost confirmation.** A producer sends order #42 to Kafka. Kafka stores it, but the **ack**, its "got it" reply, is lost on the network. The producer cannot tell "my message was lost" from "the reply was lost". It has two choices:

- Don't resend: at-most-once. Never duplicated, but lost whenever the message itself really did not arrive.
- Resend: at-least-once. Never lost, but in this case Kafka now holds #42 twice.

**The same choice on the consumer side** is about when it commits its offset, that is, saves "I am done up to here":

```python
# sketch: at-most-once = commit, then process
msg = consumer.poll()
consumer.commit()   # crash here: msg is never processed
process(msg)

# sketch: at-least-once = process, then commit
msg = consumer.poll()
process(msg)
consumer.commit()   # crash before this: msg is processed again
```

After a restart, the consumer resumes from its last committed offset. Commit first, and a crash skips the message. Process first, and a crash repeats it.

**Exactly-once** means each message affects the result exactly once, even when things are retried. Nothing can stop a retry from sending a second copy, so exactly-once is built as **at-least-once plus deduplication**: keep retrying until confirmed, and make the second copy harmless. Inside Kafka, an idempotent producer numbers its messages so the broker drops a resent copy, and transactions save a consumer's output and its offset together, all or nothing. When the output leaves Kafka, for example into a database, the sink must deduplicate too.

**Choosing.** At-most-once suits data you can afford to lose, such as frequent sensor samples. At-least-once is the common default, with consumers that tolerate duplicates. Exactly-once is worth its extra cost where a duplicate costs money, such as payments.

> At-most-once may lose messages but never duplicates; at-least-once retries, so nothing is lost but duplicates happen; exactly-once is at-least-once plus deduplication, so each message counts once. On a consumer it comes down to committing the offset before or after processing.
