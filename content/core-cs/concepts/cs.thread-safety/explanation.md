Code is **thread-safe** if it keeps working correctly when several threads call it at the same time. A function is **reentrant** if it can be started again before an earlier call has finished, and both calls still work.

Why care: "What does thread-safe mean?" is a common question, and "reentrant vs thread-safe?" is the follow-up that separates good answers from memorised ones.

Here is a function that is neither. It builds its result in a shared, module-level list:

```python
buf = []                        # shared by every caller

def full_name(first, last):
    buf.clear()
    buf.append(first)
    buf.append(last)
    return " ".join(buf)
```

Two threads call it. T1 clears `buf` and appends `"Ada"`, then the operating system switches to T2. T2 clears `buf` and appends `"Alan"` and `"Turing"`. T1 resumes, appends `"Lovelace"`, and returns `"Alan Turing Lovelace"`. Both threads shared one list, so their steps got mixed.

**Fix 1: a lock.** Wrap the body in `with lock:`. Now threads take turns, so the function is thread-safe. But it is not reentrant. If the same thread enters it again while still inside, for example from an interrupt handler that pauses the thread midway and runs extra code, the second call waits for a lock its own first call holds. It waits forever.

**Fix 2: no shared state.** Build the result in a local list:

```python
def full_name(first, last):
    parts = [first, last]       # a new list on every call
    return " ".join(parts)
```

Each call gets its own `parts`, so calls cannot disturb each other, whether they come from two threads or from the same thread re-entering. This version is reentrant, and thread-safe with no lock at all.

The rule: a function that keeps all its state in local variables and arguments is reentrant, and that makes it thread-safe too. A function made thread-safe with a lock is not reentrant. When you can, prefer designs with no shared mutable data. When data must be shared, guard every access to it with a lock.

> Thread-safe means correct when called from many threads at once, often by locking shared data. Reentrant means safe to start again before an earlier call finishes, because it uses only local data. Reentrant implies thread-safe; locked code is thread-safe but not reentrant.
