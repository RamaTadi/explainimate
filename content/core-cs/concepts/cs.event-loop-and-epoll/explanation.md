A server with 10,000 open connections does not need 10,000 threads. One thread can ask the operating system (OS): "wake me when **any** of these sockets is ready", then handle just those. That is **I/O multiplexing**, and the loop around it is an **event loop**.

Why care: this is how nginx, Redis, Node.js and Python's `asyncio` serve many clients, and "how can one thread handle thousands of connections?" is a classic senior question.

**The loop.** Every socket is non-blocking. The thread repeats:

1. **Wait**: one call sleeps until at least one socket is ready (data arrived, a new client, room to send).
2. **Handle**: for each ready socket, read or write. The data is already there, so nothing waits.
3. Go back to 1.

```python
import selectors
sel = selectors.DefaultSelector()          # uses epoll on Linux
sel.register(server, selectors.EVENT_READ) # server: a listening socket
while True:
    for key, _ in sel.select():            # sleep until something is ready
        handle(key.fileobj)                # accept, or recv and reply
```

Idle connections cost almost nothing: no thread waits on them, they just sit in the OS's watch list.

**select vs epoll.** Both are the "wait on many sockets" call; they differ in cost.

- **select** (and its cousin `poll`): every call hands the OS the full list, and the OS checks every socket. The work per wait grows with the **total** number of connections.
- **epoll** (Linux): you register each socket **once**. The OS keeps the watch list and adds a socket to a **ready list** when its data arrives. Each wait returns only the ready ones, so the work grows with how many are **ready**, not how many exist. (BSD and macOS have the same idea under the name kqueue.)

**The catch.** There is only one thread. If one handler does slow CPU work or makes a blocking call, every other connection waits. Keep handlers short, and push heavy work to a separate pool of threads or processes.

> An event loop uses I/O multiplexing: one thread registers many non-blocking sockets, sleeps in one call until some are ready, handles only those, and repeats. epoll beats select because the kernel keeps the watch list and returns only ready sockets. Never block inside the loop.
