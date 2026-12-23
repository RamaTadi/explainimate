S3 has **no real folders**. A bucket is one flat list of keys, and the "folders" you see in the console are drawn from the slashes inside those keys.

**Why care:** "Does S3 have folders?" is a classic first question. The answer explains why renaming a folder is slow, why you can't have an empty folder for free, and how rules and permissions target groups of objects.

**Two words**

- A **key** is an object's full name, such as `photos/2026/dog.jpg`. The slashes are ordinary characters.
- A **prefix** is any start of a key, such as `photos/` or `photos/2026/`. Many S3 features select objects "whose key starts with" a prefix.

```python
# bucket keys: photos/2025/beach.jpg, photos/2026/cat.jpg,
#              photos/2026/dog.jpg, photos/readme.txt
resp = s3.list_objects_v2(Bucket="my-pics", Prefix="photos/", Delimiter="/")
[o["Key"] for o in resp["Contents"]]           # ['photos/readme.txt']
[p["Prefix"] for p in resp["CommonPrefixes"]]  # ['photos/2025/', 'photos/2026/']
```

**How the illusion works**

- S3 keeps keys in sorted order.
- A LIST request with `Prefix="photos/"` picks keys that start with `photos/`.
- With a **delimiter** (a separator character, here `/`), S3 groups every key that has another `/` after the prefix, by the text up to that slash. Each group comes back once as a **common prefix**.
- The console shows each common prefix as a folder, and the remaining keys as files.

**Consequences**

- **Renaming a folder** is not one step. S3 copies each object under the prefix to a new key, then deletes the old one. With a million objects, that is a million copies.
- **"Create folder"** in the console just stores an empty object whose key ends in `/`, so the folder shows up before it holds anything.
- **Deleting a folder** means deleting every object with that prefix.
- Prefixes are how you aim things at a group: lifecycle rules (`logs/`), permissions (`my-pics/photos/*`), and S3's request-rate scaling, which grows per prefix.

**Rule of thumb:** choose key names as if they were permanent paths, because changing them later means rewriting every object.

> S3 is a flat key-value store; the slash is just a character. Folders are prefixes that the console groups by listing with a `/` delimiter, so a folder rename is a copy and delete of every object under that prefix.
