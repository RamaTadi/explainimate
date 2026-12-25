**S3 versioning** makes a bucket keep every version of every object, so an overwrite or a delete never destroys the old data by accident.

**Why care:** without versioning, a buggy deploy that overwrites `report.csv`, or a script that deletes the wrong prefix, loses data for good. "What does versioning protect against?" is a common question.

```python
s3.put_bucket_versioning(Bucket="my-app",
    VersioningConfiguration={"Status": "Enabled"})

s3.put_object(Bucket="my-app", Key="report.csv", Body=b"v1")
s3.put_object(Bucket="my-app", Key="report.csv", Body=b"v2")
s3.delete_object(Bucket="my-app", Key="report.csv")
# a plain GET now fails with 404, but both versions are still stored
```

**How it works**

- Each PUT to a key creates a new **version** with its own **version ID** (a unique string S3 generates). The newest is the **current** version; the older ones become **noncurrent** and stay stored.
- A plain GET returns the current version. A GET with a version ID returns that exact older version.
- A plain DELETE does not erase anything. S3 adds a **delete marker**, a placeholder that becomes the current version, so a plain GET answers "404 Not Found".
- To **undo the delete**, remove the delete marker: the previous version becomes current again.
- Only a DELETE that names a specific version ID removes that version permanently.

**The costs and controls**

- Every noncurrent version is stored and billed. Add a lifecycle rule that expires noncurrent versions after, say, 30 days.
- Once enabled, versioning can be **suspended** but never fully turned off for that bucket.
- **MFA delete** (multi-factor authentication delete) requires a one-time code from the bucket owner's MFA device to permanently delete a version or change the versioning setting, which blocks a stolen key from wiping history.

**What it does not protect against:** someone with permission to delete specific versions, so pair it with tight permissions, MFA delete or replication to another account.

> Versioning keeps every version of an object: overwrites add versions, and a plain delete only adds a delete marker that you can remove to restore the object. Old versions are billed until deleted by version ID; lifecycle rules expire them and MFA delete guards permanent deletion.
