These are two related ideas that are often used together.

- **Event sourcing**: instead of storing the current state, store every change as an **event** in an append-only log, and compute the state by replaying the events.
- **CQRS** (command query responsibility segregation): use one model to handle writes (**commands**) and separate models, shaped for reading, to answer **queries**.

Why care: interviewers ask "what is CQRS?" and "what are the trade-offs of event sourcing?".

**Event sourcing.** A normal table keeps only the latest balance, so every update erases history. An event-sourced account keeps the log instead:

```python
events = [("opened", 0), ("deposit", 100), ("withdraw", 30), ("deposit", 50)]

balance = 0
for kind, amount in events:
    balance += amount if kind == "deposit" else -amount
print(balance)  # 120
```

Events are never edited or deleted. A mistake is fixed by appending a correcting event. Because history is complete, you can replay part of the log to see the balance at any past moment, which is valuable for audits and debugging. For very long logs, a **snapshot** (a saved state at some point) avoids replaying from the very beginning.

**CQRS.** The write side receives a command such as "withdraw 20", checks the rules against the current state (is the balance high enough?), and appends a `withdraw 20` event. A **projector**, a process that reads new events, updates one or more **read models**: tables built for specific screens, such as a balance table, a monthly statement or a search index. Queries only read these models, so reads scale separately from writes.

**Trade-offs.**
- More moving parts than a single table.
- Read models update a moment after the write. This is **eventual consistency**: a user may briefly see the old balance.
- Old event formats live forever in the log, so code must keep understanding them.
- New or broken read models can be rebuilt by replaying the log, which is a real advantage.

The two are independent: CQRS works without event sourcing, and an event-sourced system can be read directly. Use them where history or heavy reads justify the complexity, not by default.

> Event sourcing stores state as an append-only log of events and rebuilds it by replaying them. CQRS separates the write model that validates commands from read models built for queries. I use them when history and read scaling are worth the extra complexity.
