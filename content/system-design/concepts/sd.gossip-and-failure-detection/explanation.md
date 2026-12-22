A cluster can't ask a dead node whether it is dead. Instead, every live node keeps proving it is alive, and the others notice when the proof stops.

Why care: load balancers, databases and job schedulers all need to know which nodes are up. "How does a cluster detect a dead node?" is a common follow-up question.

**Heartbeats.** Each node keeps a **heartbeat** counter and adds 1 to it every second or so. Every node also keeps a table: for each peer, the latest counter it has seen and when that counter last went up.

```text
N1's table   N2: 13   N3: 8 (no change for 6 s)   N4: 19
```

**Suspect, then declare dead.** If a peer's counter hasn't risen for longer than a **timeout**, mark it **suspected**. If it stays silent, often confirmed by other nodes too, declare it dead and stop sending it work. If a higher counter shows up later, clear the suspicion.

**The timeout is a trade-off.** A slow node and a dead node look the same from outside.

- Short timeout: crashes are caught fast, but a node that is merely slow gets wrongly declared dead.
- Long timeout: fewer false alarms, but a dead node keeps getting requests for longer.

**Spreading the news: gossip.** If every node sent heartbeats to every other node, messages would grow with N × N. A central monitor would be a single point of failure. So many clusters use **gossip**: every round, each node sends its whole table to one random peer. The peer merges it, keeping the higher counter for each node.

News spreads like a rumour. One node knows, then 2, then 4, then 8. The number that know roughly **doubles every round**, so even a large cluster hears within a handful of rounds. Each node does the same small amount of work, there is no central point, and a few lost messages don't matter because the next round repeats the news.

> Each node increments a heartbeat counter, and peers suspect it when the counter stops rising for longer than a timeout. Nodes gossip their tables to a random peer each round, so news reaches the whole cluster in about log N rounds without a central monitor.
