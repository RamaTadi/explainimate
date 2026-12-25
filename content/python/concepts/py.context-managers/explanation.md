Some things must be **cleaned up** after you use them: a file must be closed, a lock must be released. The `with` statement does the cleanup for you, every time, even when something goes wrong.

Without it, an error in the middle can skip the cleanup. That leaves files open or locks held forever.

```python
with open('data.txt') as f:    # set up: open the file
    text = f.read()            # use it
# here the file is closed, no matter what happened above
```

**What `with` does.** Think of it as three steps:

1. **Set up.** Python opens the file and binds it to the name after `as`, here `f`.
2. **Run the block.** The indented lines use the file.
3. **Clean up.** When the block ends, Python closes the file. This happens after a normal finish, after an error, and after a `return`.

The object that makes this work is called a **context manager**: any object that knows how to set itself up and clean itself up. Files and locks are context managers, and you can write your own (see the next lessons).

Compare the two ways to use a lock:

```python
lock.acquire()
work()            # if this raises, the next line never runs
lock.release()    # the lock is stuck forever

with lock:        # released even if work() raises
    work()
```

**Rule of thumb:** whenever something has to be closed, released or restored, use `with`. For files, always write `with open(...) as f:`.

> "with guarantees cleanup: it sets something up, runs the block, then always cleans up, even if the block raises. That is why we write `with open(...)` and `with lock:` instead of closing and releasing by hand."
