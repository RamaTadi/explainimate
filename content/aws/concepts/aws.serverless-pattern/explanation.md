A favourite interview prompt: "Users upload photos; show them thumbnails. Design it without servers." The standard answer chains three services: **S3 → Lambda → DynamoDB**.

**The flow**
1. The browser uploads `cat.jpg` to an S3 **uploads** bucket, often with a **presigned URL** (a temporary upload link), so the file never passes through your servers.
2. S3 sends an **event notification** for the new object, which invokes a Lambda function **asynchronously**: S3 does not wait.
3. The function reads the bucket and key from the event, downloads the image, makes a thumbnail, and writes it to a **separate thumbnails bucket**.
4. It saves a metadata item in a DynamoDB table: photo id, owner, thumbnail key, size.
5. The app lists a user's photos with one DynamoDB query and loads images from S3.

```python
def handler(event, context):
    for r in event["Records"]:
        key = r["s3"]["object"]["key"]          # e.g. "u7/cat.jpg"
        img = s3.get_object(Bucket="uploads", Key=key)["Body"].read()
        s3.put_object(Bucket="thumbs", Key=key, Body=make_thumbnail(img))
        table.put_item(Item={"photoId": key, "thumbKey": key, "bytes": len(img)})
```

Nothing runs while nobody uploads, and every part scales with traffic on its own.

**What interviewers probe**
- **The recursion trap.** If the function wrote the thumbnail back into the bucket that triggers it, each write would fire a new event and the function would call itself forever. Keep input and output in different buckets, or in a prefix the trigger does not watch.
- **Duplicates and retries.** Async calls are retried on error, and an event can arrive twice. Make the function **idempotent**: the same output key and the same item key mean a second run just overwrites with identical results.
- **Failures.** Give the function a **failure destination** so events that still fail are kept, not lost.
- **Big files and spikes.** Size memory and timeout for your largest image. A burst of uploads can start many functions at once; cap concurrency, or put an SQS queue between S3 and Lambda to smooth the load.

> Upload to an S3 bucket; its event notification invokes Lambda asynchronously; Lambda writes the thumbnail to a separate bucket and metadata to DynamoDB. I separate input from output to avoid a self-trigger loop, make the function idempotent, add a failure destination, and buffer spikes with SQS if needed.
