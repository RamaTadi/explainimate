When a consumer receives a message from SQS, the message is not removed. It is **hidden** from other consumers for a fixed time called the **visibility timeout** (30 seconds unless you change it). If the consumer deletes the message within that time, it is gone. If not, it becomes visible again and another consumer receives it.

Why care: this one timer is how SQS survives crashes, and getting it wrong is the most common cause of duplicate processing. "What is visibility timeout?" is a standard question.

**Three cases** (visibility timeout 30 s):

```text
worker finishes in 5 s and deletes      -> message gone, done once
worker crashes after 10 s               -> at 30 s message reappears, worker B retries it
worker needs 45 s, timeout is 30 s      -> at 30 s message reappears while A still works
                                           B starts it too: processed twice
```

**Why it works this way.** SQS cannot tell a slow consumer from a dead one. The timer is its rule: "if you have not deleted it by now, I assume you failed." That makes a crash harmless, because the work is retried automatically. It also means a timeout shorter than your processing time hands the same message to a second worker.

**The rule.** Set the visibility timeout comfortably longer than your slowest normal processing time. A worker that occasionally needs longer can extend the timer for that one message while it works. Keep consumers safe to run twice anyway.

**Long polling.** Consumers ask for messages by calling receive. With **short polling** (the default) the call answers at once, often with nothing, so an idle worker makes many empty calls, and each call is a billed request. With **long polling** you set a wait time of up to 20 seconds: the call stays open and returns as soon as a message arrives, or empty when the wait ends. Fewer empty responses, lower cost, and messages are picked up as soon as they land.

```python
sqs.receive_message(QueueUrl=url, WaitTimeSeconds=20)   # long polling
```

> Receiving an SQS message only hides it for the visibility timeout; if it is not deleted in time it reappears, so crashes are retried but a too-short timeout causes duplicates. Long polling waits up to 20 seconds for messages, cutting empty responses and cost.
