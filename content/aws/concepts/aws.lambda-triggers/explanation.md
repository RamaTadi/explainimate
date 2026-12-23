A Lambda function only runs when something calls it. That something is an **event source**: a service such as API Gateway, S3 or SQS that hands your function an **event**, a small JSON document describing what happened.

Why care? The way a source calls your function decides who waits for the answer and who retries when your code fails. Get that wrong and errors vanish silently.

```python
import boto3
lam = boto3.client("lambda")

# synchronous: waits, returns the function's result
lam.invoke(FunctionName="resize", InvocationType="RequestResponse")

# asynchronous: returns at once with status 202 (accepted)
lam.invoke(FunctionName="resize", InvocationType="Event")
```

**The three invocation types**

1. **Synchronous.** The caller sends the event and waits until the function returns. API Gateway and direct SDK calls work like this. If the function raises an error, the error goes back to the caller, and Lambda does not retry. The caller decides.
2. **Asynchronous.** The caller hands over the event and immediately gets `202 Accepted`. S3, SNS (Simple Notification Service) and EventBridge work like this. Lambda keeps the event in its own internal queue and runs the function soon after. If the run fails, Lambda itself retries, twice by default. After that it can send the event to a **dead-letter queue** (a queue that collects events that kept failing) or another failure destination, so you can inspect them.
3. **Poll-based.** Some sources never call anyone: SQS (Simple Queue Service) queues and streams such as Kinesis and DynamoDB Streams just hold data. Lambda runs a **poller** that reads them in batches and invokes your function synchronously with each batch. Queue messages are deleted only after the function succeeds; on failure the batch is tried again.

You do not pick the type per call for a managed source: the source decides. S3 is always async; SQS is always polled.

**Rules of thumb**
- With async and poll-based sources the same event can arrive more than once, so make handlers **idempotent**: running twice has the same effect as running once.
- Always give async functions a failure destination, or failed events are dropped after the retries.

> Lambda is invoked three ways. Synchronous callers such as API Gateway wait and handle errors themselves. Asynchronous sources such as S3 get an instant 202 while Lambda queues and retries. Poll-based sources such as SQS are read by Lambda in batches.
