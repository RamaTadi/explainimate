**Head-of-line blocking** is when the first item in a line is stuck, so everything behind it must wait, even items that are ready to go. Think of a supermarket queue where the first shopper's card fails.

Why care: "what is head-of-line blocking?" is the standard follow-up to "what does HTTP/2 improve?", and it is the reason HTTP/3 exists.

**Where it happens on the web**

1. **In HTTP/1.1**: on one connection, responses come back one after another. A slow response blocks the ones queued behind it. HTTP/2 fixed this with streams: frames from many responses are interleaved on one connection.
2. **In TCP, under HTTP/2**: this one is subtler, and it is the one interviewers mean.

**The TCP case, step by step**

TCP promises the app one ordered stream of bytes. So the receiver may hand data to the app **only in order**.

HTTP/2 sends three streams (A, B, C) over one TCP connection. Six packets go out:

```
packet:  1   2   3   4   5   6
stream:  A   A   B   C   A   B
```

Packet 2 is lost. Packets 3 to 6 arrive fine, and they hold B and C data that is complete. But TCP sees only a gap at position 2. It keeps 3 to 6 in its **receive buffer** and delivers nothing past packet 1.

After a round trip the sender resends packet 2. Only then does everything come out at once. Streams B and C waited for a loss that had nothing to do with them. TCP does not know about HTTP/2 streams, so it cannot do better.

On lossy networks, such as a phone on a weak signal, this can make HTTP/2 over one connection slower than HTTP/1.1 over several.

**The fix: order per stream**

HTTP/3 runs on **QUIC**, a transport built on UDP that knows about streams. It keeps order **separately for each stream**. When packet 2 is lost, only stream A waits for the resend; B and C get their data straight away.

The general lesson: anything that forces one shared order on independent work creates head-of-line blocking. The cure is to give each independent flow its own order.

> Head-of-line blocking is when a stuck first item makes everything behind it wait. HTTP/2 fixed it at the HTTP level, but its streams share one TCP byte stream, so one lost packet stalls them all. QUIC orders each stream separately.
