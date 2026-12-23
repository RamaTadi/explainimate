S3 can encrypt every object for you when it stores it. This is called **server-side encryption (SSE)**: you upload normal data, S3 scrambles it before writing it to disk and unscrambles it when an allowed caller reads it. There are three flavours, and the only real question between them is **who holds the key**.

```python
s3.put_object(Bucket="orders", Key="a.csv", Body=data)                 # SSE-S3 (default)
s3.put_object(Bucket="orders", Key="b.csv", Body=data,
              ServerSideEncryption="aws:kms", SSEKMSKeyId="alias/orders-key")  # SSE-KMS
s3.put_object(Bucket="orders", Key="c.csv", Body=data,
              SSECustomerAlgorithm="AES256", SSECustomerKey=my_key)    # SSE-C
```

**SSE-S3: S3 holds the key.** S3 creates and manages the keys itself. It costs nothing extra and needs no setup; new objects are encrypted this way by default. Anyone allowed to read the object (`s3:GetObject`) gets the plain data. It protects against stolen disks, not against a wrong bucket permission.

**SSE-KMS: KMS holds the key, and you control it.** S3 asks KMS (the AWS key service) to protect each object with a KMS key you choose. Two things change. A reader now needs **two permissions**: `s3:GetObject` on the object **and** `kms:Decrypt` on the key. So a bucket policy mistake alone no longer leaks the data. And every use of the key is logged in CloudTrail, so you can audit who read what. The cost is extra calls to KMS, which are billed and rate-limited.

**SSE-C: you hold the key.** You send your own key with every upload and download, over HTTPS (an encrypted connection). S3 uses it to encrypt or decrypt, then forgets it; it keeps no copy. If you lose the key, the object can never be read again, and you must build key storage yourself.

A fourth option is **client-side encryption**: you encrypt before uploading, so S3 only ever sees scrambled bytes.

**Which to pick?** SSE-S3 by default. SSE-KMS when you need control over who can decrypt, separation between storage access and key access, or an audit trail; this is the usual answer for sensitive data. SSE-C only when a rule says the key must stay with you.

> All three encrypt on the server; they differ in who holds the key. SSE-S3: S3 manages it. SSE-KMS: a KMS key you control, so readers also need kms:Decrypt and use is logged. SSE-C: you supply the key each request and S3 never stores it.
