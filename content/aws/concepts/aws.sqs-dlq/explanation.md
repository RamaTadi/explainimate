A **dead-letter queue** (DLQ) is an ordinary SQS queue where failed messages are parked. You attach it to a main queue with a rule: "after a message has been received N times without being deleted, move it to the DLQ." N is called **maxReceiveCount**.

Why care: without a DLQ, one bad message is retried again and again, wasting workers and hiding the bug. "What is a DLQ and why use one?" is a standard question.

**The problem: a poison message.** A **poison message** is one that can never succeed, for example an order with a malformed date that makes the worker throw an error. The worker never deletes it, so after each visibility timeout it reappears. It fails again, reappears again, and keeps cycling until the queue's retention period runs out and it silently disappears.

**The fix: a redrive policy** on the main queue.

```json
{ "deadLetterTargetArn": "arn:aws:sqs:eu-west-1:123456789012:orders-dlq",
  "maxReceiveCount": 3 }
```

**How it works.**
1. SQS counts how many times each message has been received.
2. Receives 1, 2 and 3 fail; each time the message reappears after its visibility timeout.
3. The count has now reached maxReceiveCount, so instead of handing it out again, SQS **moves** the message to the DLQ.
4. Healthy messages keep flowing through the main queue. The poison message waits in the DLQ for a human.

**Then operate it.**
- Put an **alarm** on the DLQ: any message there means something is broken.
- Inspect the message, fix the bug or the data.
- **Redrive**: move the messages from the DLQ back to the main queue so they are processed.

**Choosing maxReceiveCount.** Too low (1) and a short glitch, like a database briefly down, sends good messages to the DLQ. Too high and a poison message wastes many attempts. A small number such as 3 to 5 is common. The DLQ must be the same type as its main queue: Standard with Standard, FIFO with FIFO.

> A dead-letter queue catches messages that failed maxReceiveCount times, so a poison message is set aside for inspection instead of being retried forever while other messages flow. Alarm on the DLQ, fix the cause, then redrive the messages back.
