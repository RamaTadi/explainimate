"Strong" and "eventual" are the two ends of a ladder. In between are guarantees that each forbid one kind of surprise. Higher rungs forbid more, and cost more coordination between copies.

Why care: mid-level interviews ask "what is read-your-writes?" or "what is causal consistency?", and senior ones ask "linearizability vs serializability?"

**The ladder, bottom to top:**

1. **Eventual.** Copies agree once writes stop. Until then, anything can look odd. *Still allowed:* you post a comment, refresh, and it's gone, because the refresh hit a lagging copy.

2. **Read-your-writes**, usually with **monotonic reads**. You always see your own writes, and you never see older data than you've already seen: your like count never goes 11, then 10. *Still allowed:* Bob sees Carol's reply "Congrats!" but not Alice's post "I got the job!" that it answers.

3. **Causal.** If a write was made after seeing another, its **cause**, everyone sees the cause first. Carol wrote "Congrats!" after reading Alice's post, so nobody sees the reply without the post. This includes rung 2. *Still allowed:* two unrelated posts can appear in different orders to different readers, and a read can miss a write that finished a moment ago.

4. **Linearizable.** The system behaves as if there were one copy. Once a write finishes, every later read, by anyone, returns it. *Still allowed:* nothing. *Cost:* every operation coordinates, so it is slowest, and during a network partition one side must stop answering.

```text
rung              forbids
eventual          (nothing until copies settle)
read-your-writes  your own write vanishing; time going backwards
causal            a reply seen before its question
linearizable      any read missing a finished write
```

**How to choose:** pick the weakest rung your feature can live with. A comment section needs read-your-writes and probably causal. A username check or a lock needs linearizable.

**Linearizable is not serializable.** **Serializability** is about transactions, groups of reads and writes on many rows: the result must equal running them one at a time, in some order. Linearizability is about single items and real time. A database offering both is called strictly serializable.

> Eventual only promises convergence. Read-your-writes adds "you see your own writes", causal adds "causes are seen before effects", and linearizable acts like one copy, so every read sees every finished write. Each rung forbids an anomaly and costs coordination.
