**S3** (Simple Storage Service) is AWS's object storage: you hand it whole files, it keeps them safely, and any program can fetch them back over HTTP by name.

**Why care:** S3 holds most of the data on AWS, such as images, backups, logs and data lakes. Nearly every AWS design and interview touches it.

**The three words to know**

- A **bucket** is a named container. Its name is unique across all of AWS, and it lives in one Region you choose.
- An **object** is one stored file: its data, up to 5 TB, plus **metadata** (facts about it, such as its content type and size).
- A **key** is the object's full name inside the bucket, such as `photos/2026/dog.jpg`. Bucket plus key finds exactly one object.

```python
import boto3
s3 = boto3.client("s3")

s3.put_object(Bucket="my-pics", Key="photos/2026/dog.jpg", Body=data)
obj = s3.get_object(Bucket="my-pics", Key="photos/2026/dog.jpg")
print(obj["ContentLength"])   # size in bytes
```

**How it behaves**

- You work with whole objects through a small API (the set of calls a service accepts): PUT to store, GET to read, DELETE to remove, LIST to see keys.
- There is **no in-place edit**. To change one line of a log file you upload the whole object again, and the new object replaces the old one.
- After a successful write, every later read returns the new data.
- Storage is effectively unlimited. You pay for the data stored and the requests made, not for a disk size chosen in advance.

**What it is not**

- Not a disk for a running database: it cannot change a few bytes in the middle of a file.
- Not a real folder tree: the slashes in a key are just characters in the name. The next concept shows how the "folders" you see are an illusion.

**Rule of thumb:** files that are written once and read many times, by key, over HTTP, belong in S3.

> S3 is object storage: buckets, created in a Region, hold objects, each a whole file plus metadata addressed by a unique key. You PUT and GET whole objects over HTTP, so there are no in-place edits, and storage scales without limit.
