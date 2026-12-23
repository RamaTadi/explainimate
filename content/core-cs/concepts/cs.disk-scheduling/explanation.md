**Disk scheduling** is how the operating system decides the order in which to serve pending read and write requests on a hard disk.

Why care: "explain SCAN disk scheduling" is a common operating-systems exam and campus-interview question, usually with a worked example.

A hard disk stores data on circular **tracks**, numbered here 0 to 199. One **head** on a moving arm reads them. Moving the head from track to track, a **seek**, is the slow part, so a good order means less total head movement.

The standard example: the head is at track **53**, and requests arrive in this order:

```text
98, 183, 37, 122, 14, 124, 65, 67
```

**FCFS** (first come, first served) serves them in arrival order. The head zigzags 53 → 98 → 183 → 37 → … for **640** tracks of movement. Fair, but wasteful.

**SSTF** (shortest seek time first) always goes to the nearest pending track. From 53 that is 65, then 67, 37, 14, 98, 122, 124, 183: only **236** tracks. The catch is **starvation**: a request far from the head can wait forever if new requests keep arriving close to the head.

**SCAN**, the **elevator algorithm**, sweeps in one direction, serving every request it passes, until it reaches the end of the disk, then reverses. Heading toward 0: 37, 14, the end at 0, then back up through 65, 67, 98, 122, 124, 183. That is also **236** tracks here. Its real advantage is fairness: every request is served within one sweep there and back, so nothing starves.

Summary for this queue:

| algorithm | total head movement |
|---|---|
| FCFS | 640 |
| SSTF | 236 (may starve) |
| SCAN | 236 (no starvation) |

These algorithms matter for spinning disks. An **SSD** (solid-state drive) has no moving head, so it reaches any block in about the same time and needs only simple ordering.

> Disk scheduling orders requests to reduce head movement. FCFS is fair but zigzags, SSTF picks the nearest track but can starve far requests, and SCAN sweeps like an elevator so every request is served within one pass.
