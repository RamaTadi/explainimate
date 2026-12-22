**Two-phase commit (2PC)** is a way to make one transaction that spans several databases all-or-nothing: either every database commits its part, or none does.

Why care: a single database gives you this for free with a **transaction**. Once one action touches two databases, each can only commit its own part. A crash in between can leave an order saved but never paid for.

**The example.** Placing order #7 inserts a row in the Orders database and debits $100 in the Payments database. A new component, the **coordinator**, runs the protocol. The databases are the **participants**.

```text
Phase 1 - prepare
  coordinator -> Orders, Payments: PREPARE
  each one: does the work, saves it to disk, locks the rows, votes
  Orders: YES   Payments: YES

Phase 2 - commit
  all YES  -> coordinator records "commit", sends COMMIT to all
  any NO   -> coordinator sends ABORT to all, everyone rolls back
```

**Why two phases.** A YES vote is a **promise**: "I have everything saved and locked, and I can commit even after a restart." Only once every participant has promised is it safe to tell all of them to commit. If any one cannot promise, for example Payments finds too little money, nobody commits.

**The weak spot: blocking.** Suppose both vote YES and the coordinator crashes before sending the decision. A participant cannot abort, because it promised and the coordinator may have chosen commit. It cannot commit either, because it does not know whether the other side voted NO. So it waits, holding its locks. Other transactions that need those rows wait too, until the coordinator comes back and reads its decision from its own log.

**Other costs.** Every transaction pays two network round trips while holding locks, so throughput drops. Every participant must support the prepare step, which many services and third-party APIs do not offer.

**When to use it.** 2PC fits a small number of databases inside one system you control, where atomicity matters more than speed. Across independent services, teams usually prefer a **saga**: a chain of local transactions with undo steps.

> Two-phase commit uses a coordinator: phase one asks every participant to prepare and vote, phase two commits only if all voted yes, otherwise aborts. It is atomic across databases, but if the coordinator crashes after the votes, participants block while holding locks.
