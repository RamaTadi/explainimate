**SQS** (Simple Queue Service) is a message queue that AWS runs for you. Producers send messages into it; consumers pull them out, do the work and then delete them. You never manage a server, and the queue keeps the messages safe until they are processed.

Why care: SQS is the default way to decouple services on AWS. "What is SQS?" and "Standard vs FIFO?" are classic fresher questions.

**The smallest example** (Python with boto3, the AWS SDK for Python):

```python
import boto3
sqs = boto3.client("sqs")
sqs.send_message(QueueUrl=url, MessageBody="order 42")    # producer

resp = sqs.receive_message(QueueUrl=url)                  # consumer
for msg in resp.get("Messages", []):
    ship(msg["Body"])
    sqs.delete_message(QueueUrl=url, ReceiptHandle=msg["ReceiptHandle"])
```

**How it works.**
1. The producer sends a message. SQS stores copies on several servers so it is not lost.
2. A consumer **polls**: it asks the queue for messages. SQS never pushes; consumers pull.
3. Receiving does **not** remove the message. It is hidden from other consumers for a while. The consumer must call `delete_message` with the **receipt handle**, a token for that particular receive, after finishing the work.
4. If the consumer never deletes it (for example it crashed), the message becomes visible again and another consumer gets it.

Each message is worked on by one consumer at a time, so to go faster you simply run more consumers.

**Two queue types.**
- **Standard**: nearly unlimited throughput. Delivery is **at-least-once**: a message can occasionally arrive twice. Order is best-effort, so messages may arrive out of order.
- **FIFO** (first in, first out): messages come out in exactly the order they went in, and duplicates sent within a short window are dropped. The price is lower throughput.

Rule of thumb: use Standard unless order truly matters, such as the steps of one bank account. Either way, write consumers that can safely handle a repeat.

> SQS is a managed pull-based queue: producers send, consumers receive, process and then delete each message, which is worked on by one consumer at a time. Standard gives huge throughput with at-least-once, best-effort-order delivery; FIFO gives strict order and deduplication at lower throughput.
