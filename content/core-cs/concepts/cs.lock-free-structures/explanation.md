A **lock-free** data structure lets many threads use it at once without any locks. Each change is prepared privately and then published with a single compare-and-swap (CAS), an atomic "replace it only if it is still what I saw" instruction. A thread whose CAS fails simply tries again.

Why care: with a lock, if the thread holding it is paused by the operating system, every other thread waits. Lock-free structures avoid that, and "what does lock-free mean?" is a senior interview question.

The classic example is a stack built as a linked list, where `top` points at the newest node. A push looks like this (pseudocode):

```python
def push(value):
    node = Node(value)
    while True:
        old = top                 # 1. read the current top
        node.next = old           # 2. link the new node privately
        if CAS(top, old, node):   # 3. publish: only if top is still old
            return
        # another thread changed top: retry
```

Two threads push at the same time onto the stack B → A:

1. T1 (pushing X) and T2 (pushing Y) both read `top` = B and point their new node at B. Nothing shared has changed yet.
2. T1's CAS succeeds: `top` moves from B to X.
3. T2's CAS expects B, but `top` is X, so it **fails** and writes nothing. Without this check, X would have been silently lost.
4. T2 loops, reads X, points Y at X, and its CAS succeeds. Stack: Y → X → B → A.

Nobody waited; the loser only redid a few cheap lines.

What "lock-free" promises: **at least one thread always makes progress**, even if another is paused halfway through. A paused thread holds nothing, so it can't block anyone. A stronger promise, *wait-free*, means every thread finishes within a fixed number of steps.

The costs:

- Under heavy contention, threads may retry many times.
- Correct lock-free code is very hard to write. A classic trap is the **ABA problem**: `top` changes from B to something else and back to B, so a CAS wrongly sees "unchanged".

So in practice, use well-tested library versions, such as concurrent queues, and keep plain locks for most code.

> A lock-free structure has no locks: each update is prepared privately and published with one compare-and-swap, retried if it fails. Some thread always makes progress, so a stalled thread can never block the others. The price is retries and tricky correctness.
