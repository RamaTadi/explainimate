Large files like images and videos are kept in **object storage**: a separate service built for files. The database stores only a short reference to each file.

**Why care:** "where do you store user uploads, and why not in the database?" is a common fresher question. Nearly every design with photos, videos or documents uses this pattern.

**The simple idea, and why it hurts.** You could put a photo's bytes straight into a database column, stored as a **blob** (binary large object: raw bytes the database does not understand). With millions of photos:

- the database grows enormous and backups get slow,
- every time someone views a photo, the whole file streams through the database and the app server, using resources that real queries need.

**How object storage works.** Files live as **objects** inside **buckets** (named containers). Each object has three parts:

```text
key:       photos/u42/cat.jpg     (a path-like name)
bytes:     the file itself
metadata:  type image/jpeg, size, upload time
```

**Upload.** The app sends the bytes to the bucket under a key, then saves **only the key** in the database:

```text
users row:  id=42  name=Ana  photo_key=photos/u42/cat.jpg
```

**View.** The app reads that small row and gives the browser a **URL** (a web address) for the object. The browser downloads the bytes **straight from storage**. They never pass through the app or the database.

**Objects are written whole.** You cannot change a few bytes inside an object. When the user crops the photo, the app uploads a new object and updates the key in the row.

**The trade.** Object storage gives practically unlimited, cheap capacity and keeps several copies of each file for you. In return you cannot search inside files, writes replace whole objects, and you find files through your database, which holds the keys and any searchable details.

> I store images and videos as objects in object storage, addressed by a key, and keep only that key or URL in the database. Clients download the bytes directly from storage, so the database stays small and fast.
