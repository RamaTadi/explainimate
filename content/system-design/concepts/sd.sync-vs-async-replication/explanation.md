**Synchronous vs asynchronous replication** is about one moment: when the leader tells the client "your write is saved".

The **leader** is the database server that accepts writes; a **follower** keeps a copy and receives every change from the leader.

**Why care.** This single choice decides whether a crash can lose data the user was told is saved, and how slow every write is.

**A small example.** A client sets a balance from 80 to 50.

- **Synchronous**: the leader stores 50, sends the change to the follower, waits until the follower replies "stored", then answers OK. The client waits for two machines and the network trip between them.
- **Asynchronous**: the leader stores 50 and answers OK at once. The change is copied to the follower a moment later, in the background.

```
synchronous:   write -> leader -> follower -> "stored" -> OK
asynchronous:  write -> leader -> OK      (copy to follower later)
```

**What can go wrong.**

- **Leader crashes right after OK.** A follower is promoted to be the new leader. With synchronous replication it already has 50, so nothing confirmed is lost. With asynchronous replication the copy may not have arrived, so the promoted follower still says 80: a confirmed write is **lost**.
- **Follower is slow or down.** A synchronous leader cannot answer OK until that follower replies, so every write stalls. An asynchronous leader keeps working; the follower just falls behind. That gap is **replication lag**.

**The trade-off.** Synchronous buys **durability**, meaning a confirmed write survives the loss of one machine, at the cost of slower writes and a dependency on the follower. Asynchronous buys speed and keeps accepting writes, at the cost of possibly losing the newest writes on a crash.

**The common middle ground.** Make **one** follower synchronous and the rest asynchronous. Every confirmed write is then on at least two machines, and if the synchronous follower fails, another follower is made synchronous in its place.

> "Synchronous replication confirms a write only after a follower has stored it: no confirmed write is lost if the leader dies, but writes are slower and stall if the follower is down. Asynchronous confirms immediately: fast, but recent writes can be lost. Many systems use one synchronous follower."
