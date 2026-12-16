**Object storage** is the cheap cloud storage almost every data lake is built on. It keeps data as **objects** (a whole blob of bytes plus a little metadata) inside a **bucket** (a named container), and finds each object by a string called its **key**. Amazon S3 is the best-known example; the other big clouds offer the same model.

Why care: "What is object storage and how is it different from a file system?" is a common fresher question, and its rules explain many lake designs.

**Talking to a bucket.** Programs use a few simple calls over the network: PUT an object by key, GET it by key, LIST keys that start with a prefix, DELETE it.

```python
import boto3                       # the Python client for S3
s3 = boto3.client("s3")
s3.put_object(Bucket="lake", Key="raw/orders/2026-12-18.csv", Body=data)
obj = s3.get_object(Bucket="lake", Key="raw/orders/2026-12-18.csv")
```

**Flat, not a tree.** A file system is a tree of real folders. A bucket is one flat list of keys. In `raw/orders/2026-12-18.csv` the slashes are just characters. A "folder" is only a shared **prefix**: listing the prefix `raw/orders/` returns every key that starts with it, so tools can draw folders, but none exist.

**Whole objects only.** On your laptop you can open a file and change one line in place. An object cannot be edited in place. To fix one row in a large object, you write a **complete new object** that replaces the old one. Renaming a "folder" means copying every object to a new key and deleting the old one, which is slow when there are many.

**Why lakes use it anyway.**
- **Cheap** per byte, so keeping raw history is affordable.
- **Practically unlimited**: you never add disks.
- **Durable**: it keeps copies on several machines, so a failed disk loses nothing.
- **Shared**: many machines can read the same objects at once over the network, so processing power can be added separately from storage.

These rules shape the rest of data engineering: lake files are written once and replaced rather than edited, and table formats add a log on top to make many object writes behave like one change.

> Object storage keeps immutable objects in a flat bucket, addressed by key and accessed over the network with PUT, GET and LIST. Folders are just key prefixes. It is cheap, durable and practically unlimited, which is why data lakes are built on it.
