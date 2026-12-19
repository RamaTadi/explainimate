A consumer reads messages one after another. Now one message has `"amount": "abc"` in it. Processing it fails, the retry fails, and every retry after that fails too, because the data itself is broken. A message like this is called a **poison message**.

**The danger is everything behind it.** If the consumer keeps retrying, it never reaches the next message. Thousands of good orders pile up behind one broken one. This is called **head-of-line blocking**: the message at the front holds up the whole line.

**The fix: a dead-letter queue.** A **dead-letter queue**, or **DLQ**, is a separate side queue for messages that could not be processed. The rule is simple:

```python
MAX_ATTEMPTS = 3

def handle(msg):
    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            process(msg)
            return                       # success: move on
        except Exception as err:
            last_error = err             # (real code waits a bit between tries)
    dead_letters.send(msg, error=str(last_error))   # park it, keep going
```

After three failed attempts, the message is moved to the DLQ together with the error, and the consumer carries on with the next message. The main flow keeps moving, and nothing is silently lost.

**A DLQ is only useful if someone looks at it.**
- **Alert** when messages land in the DLQ, so a person checks quickly.
- **Store the reason**: the error text, the source and the time, so the cause is easy to trace.
- **Replay** once fixed: correct the bug or the data, then send the messages back into the main queue. Moving them back is often called a **redrive**.

**Retry first, dead-letter last.** Many failures are transient (short-lived), like a database that is briefly busy. Those deserve a few retries with growing waits before they give up. A message with bad data will never pass, so it goes to the DLQ after the limit.

**One trade-off.** Skipping a message changes the order. If order 42's "paid" event is in the DLQ while its "shipped" event goes through, the consumer may see shipped before paid. When order matters per key, some teams pause that key's later messages, or make the consumer handle events in any order.

> A poison message fails every time, and retrying it forever blocks everything behind it. After a few retries, move it to a dead-letter queue with its error so the main flow keeps moving, alert on the DLQ, fix the cause and replay it.
