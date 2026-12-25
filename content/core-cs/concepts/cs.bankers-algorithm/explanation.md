The **banker's algorithm** is the safety check behind deadlock avoidance when there are several kinds of resource. Like a cautious banker, it lends only if every customer could still be paid in full.

Why care: "explain the banker's algorithm with an example" is a classic campus-interview question.

Each process declares its maximum need up front. The system keeps four tables, one column per resource type (A, B, C):

- **Available**: free units of each type.
- **Allocation**: what each process holds.
- **Max**: the declared maximum.
- **Need = Max − Allocation**: what it may still ask for.

A textbook example (numbers illustrative), with Available = `3 3 2`:

| process | Allocation | Max | Need |
|---|---|---|---|
| P0 | 0 1 0 | 7 5 3 | 7 4 3 |
| P1 | 2 0 0 | 3 2 2 | 1 2 2 |
| P2 | 3 0 2 | 9 0 2 | 6 0 0 |
| P3 | 2 1 1 | 2 2 2 | 0 1 1 |
| P4 | 0 0 2 | 4 3 3 | 4 3 1 |

**The safety check** repeats one move: find an unfinished process whose whole Need row fits in Available, type by type. Pretend it finishes and returns what it holds: add its Allocation to Available.

- P0 needs 7 of A; only 3 are free. Skip.
- P1 needs `1 2 2`, which fits `3 3 2`. It finishes: Available becomes `5 3 2`.
- P3 fits next: Available becomes `7 4 3`.
- Then P0 (`7 5 3`), P2 (`10 5 5`) and P4 (`10 5 7`).

All finished, so **P1, P3, P0, P2, P4** is a safe sequence: the state is safe. If no unfinished process fits, it is unsafe.

**Handling a request**: check it is within the process's Need and within Available, pretend to grant it, and run the safety check. Grant only if the result is safe; otherwise the process waits.

The cost: every maximum must be known in advance and every request pays for a check, so general-purpose operating systems rarely use it.

> The banker's algorithm keeps Available, Allocation, Max and Need. It repeatedly finds a process whose Need fits Available and adds back its allocation. If all finish, the state is safe; a request is granted only if it stays safe.
