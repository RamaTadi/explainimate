A file-sync app (a shared drive) keeps the same files on your laptop, your phone and the server. If you edit one sentence in a 1 GB file, uploading the whole gigabyte again would be slow and wasteful. The trick is to upload **only the parts that changed**.

**Chunks and hashes.** The app splits each file into pieces called **chunks** (a few megabytes each in practice; tiny in the lesson). For every chunk it computes a **hash**: a short fingerprint calculated from the chunk's bytes. Same bytes always give the same hash; different bytes almost certainly give a different one. A file is then described by a **manifest**, the ordered list of its chunk hashes.

```text
"the cat sat. a dog ran. birds sing."   (9-character chunks)
chunks:  "the cat s" "at. a dog" " ran. bir" "ds sing."
hashes:   45c0        927e        313a        98ec
```

**Sync = compare hashes.** To upload a new version, the client sends the manifest and asks the server which hashes it does not have yet, then uploads only those chunks. Change "dog" to "cow" and only the second chunk gets a new hash, so one chunk travels.

**Deduplication.** The server stores chunks in object storage keyed by their hash. If two files, or two users, contain an identical chunk, it is stored once. When a colleague uploads the same presentation you already uploaded, nothing new is sent at all.

**The insertion problem.** Fixed-size chunks have a weakness. Insert "big " before "dog" and every character after the edit shifts right, so every later chunk boundary falls in a different place: four of the five new chunks have new hashes, and almost the whole file uploads again.

**Content-defined chunking** fixes this. Instead of cutting every N bytes, the app cuts wherever the content itself matches a pattern. Real systems compute a rolling hash over the last few bytes and cut when it hits a chosen value; in the lesson we simply cut after each ". " (illustrative). Because boundaries follow the content, an insertion moves only the boundaries next to it:

```text
"the cat sat. " "a big dog ran. " "birds sing."
   b4e3 (same)     e5ce (new)       a89a (same)
```

Only one chunk uploads.

> Split files into chunks named by their content hash; a file is a list of hashes. Upload only the chunks the server lacks and store each unique chunk once. Use content-defined chunking so an insertion changes only the chunk around it, not every chunk after it.
