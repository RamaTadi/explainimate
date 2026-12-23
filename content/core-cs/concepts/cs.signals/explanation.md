A **signal** is a small notification that the kernel delivers to a process to tell it something happened, like a tap on the shoulder. It carries no data, just which signal it is.

Why care: Ctrl+C and SIGTERM vs SIGKILL are common questions, and they decide whether a server shuts down cleanly or loses work.

Every signal has a name (and a number). The ones to know:

- **SIGINT** (interrupt): sent to the program running in your terminal when you press **Ctrl+C**.
- **SIGTERM** (terminate): a polite "please stop". It is what the `kill <pid>` command sends by default.
- **SIGKILL**: `kill -9 <pid>`. Ends the process immediately.
- **SIGCHLD**: tells a parent that one of its children finished.

When a signal arrives, the kernel interrupts whatever the process was doing and does one of three things:

1. **Runs the process's handler**, if it installed one: a function to call for that signal. Afterwards the process carries on.
2. **Ignores it**, if the process asked for that.
3. Otherwise takes the **default action**, which for most of these signals is to terminate the process.

```python
import signal, time

def on_term(signum, frame):
    print("got SIGTERM, cleaning up")
    raise SystemExit(0)

signal.signal(signal.SIGTERM, on_term)   # install a handler
while True:
    time.sleep(1)                        # pretend to work
# kill <pid>     ->  got SIGTERM, cleaning up   (then exits)
# kill -9 <pid>  ->  Killed                     (nothing printed)
```

`kill` delivers SIGTERM, our handler runs, and the program can save its work before exiting. `kill -9` delivers SIGKILL, and the handler never runs.

That is the key rule: **SIGKILL cannot be caught, blocked or ignored**. The kernel ends the process directly, so the process gets no chance to clean up, close files properly or finish a write. That guarantee is why it exists: it always works, even on a stuck or misbehaving process.

Ctrl+C works the same way: SIGINT arrives, and Python's built-in handler turns it into a `KeyboardInterrupt` exception, which stops your program unless you catch it.

Good practice when stopping a process: send **SIGTERM first**, give it a few seconds to clean up, and only then send SIGKILL.

> A signal is a small notification from the kernel to a process: Ctrl+C sends SIGINT, kill sends SIGTERM. The process can handle, ignore or take the default action. SIGKILL cannot be caught, so it kills at once without cleanup. Send SIGTERM first.
