**Multipart upload** sends one big object to S3 as many smaller **parts**, in parallel, and S3 joins them into a single object at the end.

**Why care:** "How do you upload a 50 GB file reliably?" A single PUT request can carry at most 5 GB. Even below that, one long upload that fails at 90% must start again from zero.

```python
from boto3.s3.transfer import TransferConfig

cfg = TransferConfig(multipart_threshold=100 * 1024**2,  # use parts above 100 MB
                     multipart_chunksize=100 * 1024**2,  # 100 MB per part
                     max_concurrency=10)                 # 10 parts at once
s3.upload_file("backup.tar", "my-backups", "2026/backup.tar", Config=cfg)
```

**How it works**

1. **Start**: the client asks S3 to begin a multipart upload and gets an **upload ID**.
2. **Upload parts**: the file is cut into numbered parts (5 MB to 5 GB each, up to 10,000 parts). Parts go up in parallel over several connections, which uses far more bandwidth than one stream. A part that fails is retried **on its own**; the others are untouched.
3. **Complete**: the client sends the list of part numbers, and S3 assembles them into one object. Until then, the object does not exist.

Uploaded parts of an upload that is never completed or aborted stay stored and **billed**. Add a lifecycle rule that aborts incomplete multipart uploads after a few days.

**Other performance levers**

- **Byte-range GETs**: download different ranges of one object in parallel, the mirror image of multipart upload.
- **Request rate per prefix**: S3 supports at least 3,500 writes and 5,500 reads per second for each prefix (the start of a key, like `logs/2026/`), and scales up automatically as load grows. While it scales it may answer "503 Slow Down", so clients should retry with backoff. For very high rates, spread keys over several prefixes.
- **Transfer Acceleration**: far-away clients upload to a nearby AWS edge location, and the data crosses AWS's own network to the bucket.

**Rule of thumb:** use multipart (the SDK's upload helpers do it for you) for anything over about 100 MB, and design key prefixes so hot traffic is spread out.

> For large objects use multipart upload: start it, upload numbered parts in parallel, retry only failed parts, then complete it so S3 assembles them; it is required above 5 GB. Abort leftovers with a lifecycle rule, and scale throughput with byte-range GETs and keys spread across prefixes.
