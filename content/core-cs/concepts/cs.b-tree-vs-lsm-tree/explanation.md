A **storage engine** is the part of a database that puts data on disk. The two main designs differ on one question: **when a value changes, overwrite it where it lives, or write the new version somewhere new?**

Why care: "What is an LSM tree and when does it beat a B-tree?" and "Why are LSM writes fast?" are common senior questions.

**B-tree engine: update in place.** Data lives in fixed-size **pages** arranged as a B+ tree. To change key 7, the engine finds the leaf page holding 7, reads it into memory, changes it, and writes the whole page back to its own spot on disk. Every write is a **random** page write, even for a one-byte change. Reads are one path from root to leaf.

**LSM tree: append now, sort out later.** (LSM = *log-structured merge*.)

1. A write is **appended** to a log on disk, used only to recover after a crash, and inserted into the **memtable**, a sorted table in memory.
2. When the memtable is full, it is written to disk as one **immutable** (never changed again) **sorted file**, often called an **SSTable** (sorted string table). That is one big **sequential** write for thousands of changes.
3. Files pile up, and the same key can appear in several.

**Reading** checks the memtable first, then files from **newest to oldest**, and returns the first match, since the newest version wins. To avoid opening every file, each file has a **Bloom filter**, a tiny summary that can say "this key is definitely not here".

**Compaction.** In the background, the engine merges files into fewer, larger ones, keeping only the newest version of each key and dropping deleted keys (a delete is written as a **tombstone**, a marker meaning "deleted"). This rewrites the same data several times, called **write amplification**, and needs spare disk space while it runs.

**When each fits.**

- **LSM** (Cassandra, RocksDB): write-heavy work such as event logs, metrics, messaging, time series.
- **B-tree** (PostgreSQL, MySQL's InnoDB): read-heavy or mixed transactional work that needs predictable reads and range scans.

> A B-tree updates pages in place, giving simple, predictable reads but a random write per change. An LSM tree buffers writes in a sorted memtable and flushes them as immutable sorted files sequentially, so writes are fast; the price is reads that may check several files and background compaction that rewrites data.
