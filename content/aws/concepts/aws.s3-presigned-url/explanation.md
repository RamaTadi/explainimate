A **presigned URL** is a link to one private S3 object that works for anyone who has it, but only until it expires. The bucket stays private the whole time.

**Why care:** apps constantly need to hand users a private file, such as an invoice, a report or a video, without making the bucket public. "How do you share a private object temporarily?" is a common interview question.

**The smallest example.** Your server, which has AWS credentials allowed to read the object, runs:

```python
import boto3
s3 = boto3.client("s3")
url = s3.generate_presigned_url(
    "get_object",
    Params={"Bucket": "reports", "Key": "q3.pdf"},
    ExpiresIn=300,          # valid for 5 minutes
)
```

`url` is an ordinary HTTPS link. You send it to the user, who opens it in a browser with no AWS account.

**What is inside the link.** The bucket and key, when it was made, how long it lasts, who signed it, and a **signature**. The signature is a code computed from all those parts using the server's secret key. The secret key itself is never in the URL. The server makes the link on its own, without calling AWS.

**How S3 checks it.** On every request S3 recomputes the signature from the request:

- Link unchanged and still in time → the file is returned.
- Anything edited, such as the key or the expiry → signatures don't match → **403**.
- After the 5 minutes → **403**, the request has expired.

The link acts with the **signer's permissions**. If the signer can't read the object, or its temporary credentials run out first, the link fails too.

**Uploads work the same way.** A presigned `put_object` URL lets a browser upload straight to S3, so large files never pass through your servers.

**Rule of thumb:** anyone holding the link can use it until it expires, so keep the expiry short and only send links over HTTPS.

> A presigned URL is a link signed with your server's credentials that grants access to one object until an expiry time. S3 verifies the signature and the time on each request, so the bucket stays private and the link stops working afterwards.
