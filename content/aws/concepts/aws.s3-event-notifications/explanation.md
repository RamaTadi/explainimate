An **S3 event notification** makes a bucket announce what happens to it. When an object is uploaded or deleted, S3 sends a small **event** to a destination you choose: a Lambda function, an SQS queue or an SNS topic. This is how you run code automatically on every upload.

Why care: "How do you trigger code on an S3 upload?" is a classic question, for example in "design an image thumbnailer".

**The setup** has three parts, stored on the bucket:
- **Event types**: which changes count, such as "object created" or "object removed".
- **Filter** (optional): only keys starting with a **prefix** such as `uploads/` or ending with a **suffix** such as `.jpg`.
- **Destination**: a Lambda function, an SQS queue or an SNS topic. You can also turn on sending every bucket event to EventBridge and route it with rules there.

**What arrives.** The event is JSON describing the change, not the file itself:

```python
def handler(event, context):
    rec = event["Records"][0]["s3"]
    bucket, key = rec["bucket"]["name"], rec["object"]["key"]
    data = s3.get_object(Bucket=bucket, Key=key)["Body"].read()   # fetch the file
```

**Picking a destination.**
- **Lambda**: run code right away, invoked asynchronously, so failed runs are retried.
- **SQS**: buffer the work for a pool of workers at their own pace.
- **SNS**: several systems react to the same upload.

**The classic trap: an endless loop.** A thumbnail function triggered by `uploads/` writes `uploads/cat-thumb.jpg`. That write is a new upload, which triggers the function again, which writes another file, and so on, costing money until someone stops it. Fix it by writing output to a **different prefix** that the filter does not match (such as `thumbnails/`) or to a **different bucket**.

**Two more facts.** Events usually arrive within seconds, but delivery is at-least-once: very rarely the same event arrives twice, so make the handler safe to repeat. And the destination must allow S3 to call it, through its resource policy.

> S3 event notifications fire on object changes such as uploads, filtered by prefix and suffix, and send an event naming the bucket and key to Lambda, SQS or SNS, or to EventBridge. Write output to a different prefix or bucket to avoid a trigger loop, and keep handlers idempotent.
