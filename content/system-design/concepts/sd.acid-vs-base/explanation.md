**ACID** and **BASE** are two different promises a datastore can make about your data. ACID promises every change is correct at once. BASE promises the system always answers, and copies agree later.

**Why care:** "ACID vs BASE?" is a common interview question, and the real skill is saying which one each part of a system needs.

**ACID, with a money transfer.** Moving 100 from account A to B is two changes, grouped in a **transaction**: a set of changes the database treats as one.

```text
A = 500, B = 100
1. take 100 from A
2. add 100 to B
commit  -> A = 400, B = 200   (both appear together)
crash after step 1 -> rolled back: A = 500, B = 100
```

ACID stands for:

- **Atomicity**: all steps happen, or none do.
- **Consistency**: the rules, like "no negative balance", always hold.
- **Isolation**: other users never see half-done work.
- **Durability**: once committed, the change survives a crash.

**BASE, with a like counter.** Many NoSQL systems keep **replicas**: copies of the data on several servers. A like is written to one replica, which says "ok" at once. It then sends the change to the other replicas in the background.

```text
replica 1: likes 11   replica 2: likes 10   replica 3: likes 10
... a moment later ...
replica 1: likes 11   replica 2: likes 11   replica 3: likes 11
```

A read from replica 3 right after the like sees 10. BASE stands for:

- **Basically Available**: some replica always answers.
- **Soft state**: copies may differ for a while.
- **Eventually consistent**: once writes stop, all copies converge.

**How to choose.** Decide per operation, not per company. Use ACID where a wrong or half-done result costs money or trust: payments, orders, stock. Use BASE where a briefly stale answer is harmless and staying up matters more: likes, feeds, view counts.

The line is not "SQL vs NoSQL" any more. Many NoSQL databases offer transactions, often for one record at a time, and SQL databases can keep replicas that lag behind.

> ACID means a transaction is all-or-nothing, keeps the rules, hides half-done work and survives crashes. BASE trades that for availability: replicas answer at once, may disagree briefly, and converge. Use ACID for money, BASE where staleness is harmless.
