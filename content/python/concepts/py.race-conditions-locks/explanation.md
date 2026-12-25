A **race condition** is a bug where two threads change the same data and the result depends on which one happens to run first. A **lock** fixes it by letting only one thread at a time into the code that changes the data.

Why care: race bugs give wrong answers only sometimes, so they slip through testing. "What is a race condition, and what does a lock do?" is a classic threading question.

```python
import threading, time

count = 0

def add_many():
    global count
    for _ in range(1000):
        value = count        # 1. read
        time.sleep(0)        # a tiny pause, like real work
        count = value + 1    # 2. write

threads = [threading.Thread(target=add_many) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(count)   # often far less than 2000
```

**Why updates get lost.** Adding one to shared data is really two steps: **read** the old value, then **write** the new one. Python can switch to another thread between those steps. Say `count` is 5. Thread A reads 5. Before A writes, thread B also reads 5. A writes 6, then B writes 6. Two additions happened, but `count` only went up by one. One update is **lost**.

`count += 1` has the same problem: it is still read, add, write. The GIL does not prevent this. It protects Python's own internals, not your variables.

**The fix: a lock.** A `threading.Lock` is an object only one thread can hold at a time. Wrap the read and the write in `with lock:`.

```python
lock = threading.Lock()

def add_many():
    global count
    for _ in range(1000):
        with lock:               # only one thread inside at a time
            value = count
            time.sleep(0)
            count = value + 1
# now it always prints 2000
```

A thread that reaches `with lock:` while another holds it **waits**. When the holder leaves the block, the lock is released, even if an error happened. So B only reads after A has written. Keep the locked block small, since waiting threads do no work.

A plain `Lock` must not be taken twice by the same thread: it would wait for itself forever. An `RLock` (re-entrant lock) allows that, for code that calls itself while holding the lock.

> "A race condition is when threads do read-modify-write on shared data and a switch between the read and the write loses an update. I put that block inside `with lock:` so only one thread runs it at a time."
