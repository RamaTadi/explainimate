A **distributed lock** makes sure only one of many machines does something at a time: runs a nightly job, or writes a shared file. The machines cannot share memory, so the lock lives in a shared **lock service** that hands it to one client at a time.

Why care: "how do you build a distributed lock?" is a senior interview question; the follow-up is "why is a TTL dangerous?"

**Why the lock needs a TTL.** If a client crashes while holding the lock, nobody else could ever get it. So the lock gets a **TTL** (time to live): it expires on its own after, say, 10 seconds.

**Why the TTL is dangerous.** The lock can expire while its holder is still alive:

1. Client 1 gets the lock (TTL 10 s).
2. Client 1 **pauses** for 15 seconds. For example a long garbage-collection pause (the runtime freezing to free memory) or a slow network. Client 1 cannot notice.
3. The lock expires. Client 2 gets it and writes to storage.
4. Client 1 wakes up, still believes it holds the lock, and writes too. It overwrites client 2's work.

Checking "do I still hold it?" right before writing does not help: the pause can come between the check and the write.

**Fix: fencing tokens.** Each time the lock service grants the lock, it also hands out a **fencing token**, a number that only ever goes up. Client 1 got 33; client 2 got 34. Every write carries the token, and the storage rejects any token lower than the highest it has seen:

```python
def write(self, data, token):
    if token < self.max_token:
        raise StaleLockError(token)   # an old lock holder
    self.max_token = token
    self.data = data
```

Client 2's write with 34 is accepted. Client 1's late write with 33 is rejected. The storage, not the client's belief, enforces safety.

Rule of thumb: a lock with a TTL alone is fine for saving effort, such as not running a job twice. When a stale holder would corrupt data, add fencing tokens, and make sure the storage checks them.

> A distributed lock lives in a shared service with a TTL so a crashed holder can't block forever. But a paused holder can outlive its TTL and write after someone else took the lock, so each grant returns an increasing fencing token and the storage rejects writes with an older one.
