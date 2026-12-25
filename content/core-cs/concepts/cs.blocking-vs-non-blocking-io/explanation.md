Programs read from sockets, files and pipes through **system calls**: requests to the operating system (OS). When the data is not there yet, the call has two choices: wait, or say "not yet".

Why care: this is how one server handles thousands of slow connections, and "blocking vs non-blocking? sync vs async?" is a common interview pair.

**Blocking.** The call does not return until data is ready. The OS puts the thread to sleep and wakes it when bytes arrive.

```python
data = sock.recv(4096)   # thread sleeps here until bytes arrive
```

Easy to write, but that thread can do nothing else while it waits. Serve 1,000 slow clients this way and you need 1,000 sleeping threads.

**Non-blocking.** The call always returns at once. If no data is ready, it says so, and the thread is free to do other work.

```python
sock.setblocking(False)
try:
    data = sock.recv(4096)
except BlockingIOError:
    print("no data yet")   # returns immediately; try again later
```

Asking again and again is called **polling**. Ask too often and you burn CPU on empty answers; ask too rarely and you react late.

**Synchronous vs asynchronous** is a second, separate question: does *your code* wait for the result?

- **Synchronous**: you get the result from the call itself, either by blocking or by your own polling loop.
- **Asynchronous**: you start the operation, carry on with other work, and are **notified** when it is ready. The notice comes as a callback (a function the system calls for you), an event, or an `await` that resumes your task.

| | what it decides |
|---|---|
| blocking / non-blocking | does this call wait, or return at once? |
| sync / async | does my code wait for the result, or get told later? |

Non-blocking calls plus "tell me when it is ready" notifications are what event loops and async frameworks are built on.

> A blocking call sleeps the thread until the data is ready; a non-blocking call returns immediately with "not ready" so the thread can do other work. Synchronous code waits for the result itself; asynchronous code starts the work and is notified when it completes.
