**Deadlock avoidance** lets processes ask for resources freely, but checks each request at runtime and refuses any grant that could later lead to deadlock.

Why care: interviewers ask "what is a safe state?" and "prevention vs avoidance?", and the safe-state idea is what the banker's algorithm builds on.

Avoidance needs one piece of advance knowledge: each process declares its **maximum need**, the most of each resource it could ever ask for.

A state is **safe** if there is at least one order of the processes in which each one can get the rest of its maximum, finish, and hand back everything it holds. That order is called a **safe sequence**.

Example, with 12 identical units of one resource (numbers illustrative):

| process | holds | max | still needs |
|---|---|---|---|
| P0 | 5 | 10 | 5 |
| P1 | 2 | 4 | 2 |
| P2 | 2 | 9 | 7 |

Nine units are held, so 3 are free. Look for an order. P1 needs 2, and 3 are free: P1 finishes and returns its 4, so 5 are free. Now P0 can finish, leaving 10 free, and then P2. The safe sequence is P1, P0, P2, so this state is safe.

Now P2 asks for 1 more unit. Three are free, so the request *could* be granted. Avoidance first **pretends** to grant it and checks again. Free drops to 2. P1 can still finish, leaving 4 free. But P0 needs 5 and P2 now needs 6. Nobody can finish, so the state would be **unsafe**. The request is refused and P2 waits until others release units.

An unsafe state is not a deadlock yet, but it may become one. Avoidance simply never steps into one.

How it differs from **prevention**: prevention changes how the code is written, such as a global lock order, so a deadlock condition can never hold. It needs no advance knowledge and makes no runtime decisions. Avoidance allows more freedom but needs every maximum up front and runs a check on each request. That is why real operating systems rarely use it for general programs.

> A safe state is one where some order lets every process get its maximum and finish. Avoidance grants a request only if the resulting state is still safe; prevention instead designs a deadlock condition away.
