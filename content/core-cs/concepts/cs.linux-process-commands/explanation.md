Linux gives you a few commands to see which programs are running and to stop one: `ps` and `top` to find a process, and `kill` to send it a signal.

Why care: "a server is slow, how do you find and kill the process?" is a common practical question, and the answer shows whether you know the difference between `kill` and `kill -9`.

```bash
$ top                     # live list, busiest process first
  PID USER   %CPU STAT COMMAND
 4210 alice  99.0 R    python worker.py
 3301 www    12.5 S    nginx
$ pgrep -f worker.py      # print the PID of matching processes
4210
$ kill 4210               # send SIGTERM: please stop
$ kill -9 4210            # send SIGKILL: stop now, no cleanup
```

Every process has a **PID** (process ID), the number the operating system uses to name it.

**Finding it.** `ps aux` prints a one-time **snapshot** of every process: its PID, its owning user, its share of CPU and memory, its state (`R` running, `S` sleeping, waiting for something) and the command that started it. `top` shows the same kind of list **live**, refreshed every few seconds and sorted by CPU, so a runaway process jumps to the top. To filter by name, use `ps aux | grep worker` or `pgrep -f worker.py`.

**Stopping it.** Despite its name, `kill` just sends a **signal**, a short notification from the kernel to a process. By default it sends **SIGTERM** (terminate), a polite request. The program can catch it, finish writing its data, close its connections, delete its temporary files and then exit.

If the process ignores SIGTERM or is too stuck to react, `kill -9` sends **SIGKILL**. A process cannot catch or ignore SIGKILL: the kernel removes it immediately. That certainty has a price. The program gets no chance to clean up, so half-written files, leftover temporary files and orphaned child processes can remain.

So the order is: find the PID, `kill`, wait a few seconds, check, and only then `kill -9`.

> I find the process with top or ps aux and note its PID. kill sends SIGTERM, which the program can handle to shut down cleanly. Only if it ignores that do I use kill -9, SIGKILL, which cannot be caught but skips all cleanup.
