The same file, say `q3.pdf`, can be stored in three very different shapes. Each shape decides **who can reach it**, **how you change it**, and **how far it scales**.

**Why care.** "S3 vs EBS vs EFS?" is one of the most common AWS questions. The answer is really "object vs block vs file".

**Block storage: a raw disk.** A disk is split into fixed-size, numbered **blocks**. The file is chopped into pieces that sit in some of those blocks. The server's **file system**, the part of the operating system that tracks which blocks belong to which file, does the bookkeeping.
- Attached to **one server**, like a hard drive.
- You can rewrite one block in the middle of a file, so small updates are fast. Databases love this.
- On AWS: **EBS** (Elastic Block Store).

**File storage: a shared folder.** A tree of folders and files, reached by a path such as `/reports/q3.pdf`. The storage service manages the blocks for you.
- **Many servers** can mount the same folder over the network at once and see the same files.
- You can still edit part of a file.
- On AWS: **EFS** (Elastic File System).

**Object storage: whole things under a key.** Each file is stored whole, as an **object**: its data plus **metadata** (facts about it, such as its type), under a unique **key** in a flat container called a **bucket**.

```text
bucket: acme-reports
key:    reports/q3.pdf     data: <the whole file>   metadata: type=pdf
```

- Read and written over **HTTP** (web requests) from anywhere, not mounted as a disk.
- Scales almost without limit and is cheap.
- No in-place edits: to change one byte you **upload the whole object again**.
- On AWS: **S3** (Simple Storage Service).

**Picking one.**
- A database's data files: **block** (EBS). It rewrites small pieces constantly.
- A folder several servers must share: **file** (EFS).
- Uploads, backups, logs, static website files: **object** (S3). Written once, read many times, growing forever.

> Block storage is a raw disk attached to one server and edited block by block (EBS). File storage is a shared folder tree many servers mount (EFS). Object storage keeps whole objects under keys in a flat bucket, reached over HTTP and replaced whole (S3).
