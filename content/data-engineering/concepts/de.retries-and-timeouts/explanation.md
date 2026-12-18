A **retry** runs a failed step again. Many failures are **transient** (short-lived): a network blip, a busy service, a server restarting. Trying again a moment later often just works.

Why care: "How do retries work, and when are they dangerous?" is a common pipeline question, and the dangerous part is what interviewers want to hear.

```python
import random, time

def call_with_retries(fn, attempts=4, base=1.0):
    for n in range(attempts):
        try:
            return fn(timeout=10)            # give up on one attempt after 10 s
        except (TimeoutError, ConnectionError):
            if n == attempts - 1:
                raise                        # out of attempts: fail loudly
            time.sleep(base * 2 ** n + random.uniform(0, 1))   # ~1, 2, 4 s
```

**Three settings make retries safe.**
- **Timeout**: the longest you wait for one attempt. Without it, a call to a server that never answers can hang forever and the pipeline stalls without an error. With it, the hang becomes an error you can retry.
- **Backoff**: wait longer after each failure, here 1, 2, then 4 seconds. Doubling the wait is called **exponential backoff**. It gives a struggling service time to recover instead of hammering it. Add **jitter**, a small random extra wait, so many clients that failed together do not all retry at the same instant.
- **Limit**: after a few attempts, stop and fail loudly so someone is alerted.

**Retry only transient errors.** A wrong password, a row with text in a number column or a missing table fails the same way every time. Retrying wastes time and hides the real problem. Fail fast instead.

**The danger: retrying a write that is not safe to repeat.** A timeout means "I don't know what happened", not "it failed". Say a task inserts order 42. The database saves the row, but the reply is lost on the way back. The task times out and retries, and order 42 is now in the table **twice**.

The fix is to make the write **idempotent**: doing it twice has the same effect as doing it once. For example, write with an upsert keyed on `order_id` (insert the row, or update it if that id already exists), so the second attempt changes nothing. Retries are only safe on top of idempotent steps.

> Retry transient errors with a timeout per attempt, exponential backoff with jitter, and a maximum number of attempts, then fail loudly. A timeout doesn't mean the write failed, so only retry writes that are idempotent.
