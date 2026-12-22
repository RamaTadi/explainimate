Every server has its own clock, and no two agree exactly. So timestamps from different servers can't be trusted to say which event happened first.

Why care: many databases resolve conflicts with **last write wins**, keeping the value with the latest timestamp. With skewed clocks, the latest timestamp can belong to the older write.

**Why clocks disagree.** Each clock is a piece of hardware that runs slightly fast or slow. Servers correct it by asking a time server over the network, but the network delay makes the correction imprecise, and a correction can even move the clock backwards.

**How it goes wrong.** Server A's clock runs 100 ms fast (illustrative).

```text
real 10:00:00.000  write x = 1 on A   stamped .100
real 10:00:00.050  write x = 2 on B   stamped .050
last write wins → keeps x = 1   (the newer x = 2 is lost)
```

**The fix: count instead of reading the clock.** A **Lamport clock** is a counter on each server, with three rules:

```python
class LamportClock:
    def __init__(self):
        self.t = 0
    def tick(self):              # before a local event or a send
        self.t += 1
        return self.t
    def receive(self, t_msg):    # when a message arrives
        self.t = max(self.t, t_msg) + 1
        return self.t

a, b = LamportClock(), LamportClock()
w1 = a.tick()        # A: write x = 1
got = b.receive(w1)  # B receives it
w2 = b.tick()        # B: write x = 2
print(w1, got, w2)   # 1 2 3
```

Every message carries the sender's counter. The receiver jumps past it, so **anything that happens after receiving a message gets a bigger number than the event that sent it**. If one event could have caused another, the cause always has the smaller number. Here 1 < 3, so x = 2 correctly wins.

**What it doesn't tell you.** Lamport numbers follow cause and effect, not real time. For two unrelated events on different servers, a smaller number doesn't mean "happened first". It just gives a consistent order, with ties broken by server id. Spotting that two events were truly simultaneous needs a **vector clock**, one counter per server.

> Wall clocks drift, so timestamps from different servers can order events wrongly and make last-write-wins drop the newer value. A Lamport clock is a counter sent with every message; receivers jump to max + 1, so effects always outnumber their causes.
