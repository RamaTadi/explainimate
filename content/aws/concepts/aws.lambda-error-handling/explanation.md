When an **asynchronous** Lambda invocation fails, Lambda tries again for you: by default two more times, waiting a little longer before each retry. If every attempt fails, the event goes to a **dead-letter queue** (DLQ) or another failure destination you configured. If you configured none, the event is dropped.

Why care: "What happens when an async Lambda fails?" and "Why make handlers idempotent?" are common questions, and retries are exactly how customers get charged twice.

**Who retries depends on how the function was called.**
- **Synchronous** (API Gateway): the error goes back to the caller. Lambda does not retry; the caller decides.
- **Asynchronous** (S3, SNS, EventBridge): the source gets "accepted" at once. Lambda keeps the event in its own queue, runs the function, and on failure retries twice, then sends it to the DLQ (an SQS queue or SNS topic) or failure destination.
- **Poll-based** (SQS): the failed messages stay in the queue and come back after the visibility timeout; the queue's own DLQ catches repeat failures.

**The catch: the handler runs more than once.** Retries rerun the whole handler, and async sources can also deliver the same event twice even without an error. Imagine a handler that charges a card and then sends an email. The email step crashes; Lambda retries; the card is charged a second time.

**The fix: make the handler idempotent**, meaning running it twice for the same event has the same effect as running it once. Use a unique ID from the event as an **idempotency key**:

```python
def handler(event, context):
    order_id = event["order_id"]
    # the payment service ignores a repeat of the same key
    payments.charge(order_id, event["amount"], idempotency_key=order_id)
    # writing the same item again just overwrites it
    table.put_item(Item={"pk": order_id, "status": "paid"})
    send_receipt(order_id)
```

Other ways: record processed IDs with a write that only succeeds if the ID is new, or design writes as "set to X" rather than "add 1". Then check the DLQ with an alarm, fix the cause, and replay its events.

> An async Lambda that fails is retried twice by default, then sent to a DLQ or failure destination, or dropped if none is set. Since retries and duplicate deliveries rerun the handler, make it idempotent with a unique key so a repeat does no extra harm.
