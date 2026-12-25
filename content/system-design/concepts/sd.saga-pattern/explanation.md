A **saga** runs a business action that spans several services as a chain of small local transactions. If a later step fails, it undoes the earlier steps with **compensating actions**, in reverse order.

Why care: in a system of separate services, each with its own database, one action often touches several of them. **Two-phase commit** would lock all of them until everyone agrees, which is slow and blocks if the coordinator dies. Sagas are the usual alternative, and "what is a compensating action?" is a common interview question.

**The example.** Placing order #7 touches three services:

```text
T1  Orders:    create order #7 (PENDING)   commit
T2  Payments:  charge card $100            commit
T3  Inventory: reserve item                FAILS: out of stock
C2  Payments:  refund $100                 commit
C1  Orders:    mark order #7 CANCELLED     commit
```

Each step commits in its own database at once. When T3 fails, T1 and T2 cannot be rolled back, because they are already committed. So the saga runs a **compensating action** for each completed step, newest first. A compensating action is a new transaction that cancels the business effect of an earlier one: a refund for a charge, a cancel for a create.

**What you give up.**
- **Isolation.** Between T2 and C2, anyone can see a charged card for an order that will be cancelled. Design for it: show "pending" statuses, or do the step most likely to fail first.
- **A true undo.** The charge and the refund both happen and both appear on the customer's statement.
- **Simplicity.** A compensation must eventually succeed, so it is retried after failures. That means it must be safe to run twice, for example by using an idempotency key so a retried refund does not pay out twice.

**Who drives the steps.** In **orchestration**, one saga coordinator tells each service what to do next and remembers how far it got. In **choreography**, each service reacts to the previous service's event. Either way, the saga's progress is saved, so after a crash it resumes instead of blocking.

> A saga is a chain of local transactions across services, each committed on its own; if a step fails, compensating actions undo the completed steps in reverse order. It avoids distributed locks but gives up isolation, so compensations must be retry-safe.
