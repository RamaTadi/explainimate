The **readers-writers problem**: many threads read shared data and a few change it. Readers can safely look at the same time, but a writer must have the data to itself.

Why care: most shared data, like a cache or a settings table, is read far more often than it is written. A plain mutex (a lock that lets one thread in at a time) makes readers queue behind each other for no reason.

The rule is **many readers OR one writer**:

- Any number of readers may be inside together, because reading changes nothing.
- A writer needs the data alone. If it wrote while someone was reading, that reader could see half-old, half-new data.

The classic solution counts the readers inside. A mutex protects the count, and a semaphore (a counter threads wait on) starting at 1 means "the room is free":

```python
read_count = 0
count_lock = Lock()
room_empty = Semaphore(1)

def reader():
    global read_count
    with count_lock:
        read_count += 1
        if read_count == 1:
            room_empty.acquire()   # first reader shuts writers out
    read_data()
    with count_lock:
        read_count -= 1
        if read_count == 0:
            room_empty.release()   # last reader lets writers in

def writer():
    room_empty.acquire()           # wait for an empty room
    write_data()
    room_empty.release()
```

Only the first reader in waits for the room, and only the last reader out frees it. Readers in between just walk in.

The catch is **starvation**: a thread that waits forever even though the system keeps working. If new readers keep arriving while others are still inside, `read_count` never reaches 0, and a waiting writer never gets in. Fixes change who goes first:

- **Writers first:** once a writer is waiting, new readers must wait. Now readers can starve instead.
- **Fair:** threads are served in arrival order, so nobody waits forever.

A ready-made version is called a **read-write lock** (Java's `ReentrantReadWriteLock`, C++'s `shared_mutex`). It pays off when reads far outnumber writes and each read takes a while. For tiny, fast reads, its extra bookkeeping can make it slower than a plain mutex.

> Readers can share data, a writer needs it alone. A read-write lock allows many readers or one writer. Naive versions let a stream of readers starve a writer, so fair locks queue new readers behind a waiting writer.
