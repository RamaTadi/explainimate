An **S3 lifecycle rule** is a policy on a bucket that moves objects to cheaper storage classes and deletes them as they get older, automatically.

**Why care:** logs, backups and exports pile up forever if nobody cleans them. Doing it by hand or with a cron job is fragile. "How do you auto-archive old logs?" is answered with one rule.

```python
s3.put_bucket_lifecycle_configuration(
    Bucket="my-app",
    LifecycleConfiguration={"Rules": [{
        "ID": "archive-logs",
        "Filter": {"Prefix": "logs/"},
        "Status": "Enabled",
        "Transitions": [
            {"Days": 30, "StorageClass": "STANDARD_IA"},
            {"Days": 90, "StorageClass": "GLACIER"},  # Glacier Flexible Retrieval
        ],
        "Expiration": {"Days": 365},
    }]},
)
```

**How it works**

- A **filter** picks which objects the rule covers: a key prefix such as `logs/`, an object tag, or the whole bucket.
- A **transition** action moves an object to another storage class once it is N days old.
- An **expiration** action deletes the object once it is M days old.
- Age is counted **per object**, from the day that object was created. A log written on day 20 moves to Standard-IA on day 50, not day 30.
- S3 checks the rules in the background, about once a day, so an action may happen a day or so after the exact age. You write no code and run no servers.

**Two more actions worth knowing**

- **Expire old versions**: in a bucket with versioning (which keeps old copies of overwritten objects), delete those old copies after N days.
- **Abort incomplete multipart uploads**: large uploads sent in parts that never finished still cost storage until removed.

**Watch out**

- Colder classes charge for a minimum number of days and a fee per GB read. Archiving data that is still read often can cost more, not less.
- Moving millions of tiny objects has a per-object transition cost that can outweigh the saving.

**Rule of thumb:** for any prefix that only grows (logs, exports, backups), add a lifecycle rule on day one.

> A lifecycle rule targets objects by prefix or tag and, based on each object's age, transitions them to colder storage classes and finally expires them. S3 applies it in the background, so archiving and cleanup need no code.
