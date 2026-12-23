The **dining philosophers** problem is a small story that shows how deadlock happens and how to stop it.

Why care: it is the classic interview example of deadlock, and the fix is the same lock-ordering trick you use in real code.

**The story.** Five philosophers sit at a round table. Between each pair of neighbours lies one fork, five forks in total. A philosopher either thinks or eats, and needs **both** neighbouring forks to eat. Philosophers stand for threads; forks stand for locks on shared resources.

**The naive solution** deadlocks:

```python
def philosopher(i):
    left, right = i, (i + 1) % 5
    while True:
        think()
        with fork[left]:
            with fork[right]:
                eat()
```

Suppose all five get hungry at the same moment. Each picks up its left fork, so all five forks are now held. Then each reaches for its right fork, which the neighbour holds and will not put down. Everyone waits for the next person around the table: a **circular wait**. Nobody ever eats.

**Fix 1: number the forks and take the lower one first.**

```python
first = min(left, right)
second = max(left, right)
with fork[first]:
    with fork[second]:
        eat()
```

Four philosophers behave exactly as before. Only philosopher 4, who sits between fork 4 and fork 0, changes: it now reaches for fork 0 first. If all are hungry at once, philosopher 4 and philosopher 0 compete for fork 0, and the loser waits holding nothing. So fork 4 stays free, philosopher 3 picks it up and eats, and the others follow. The wait can never go all the way around the table.

**Fix 2: a waiter.** A **semaphore**, a counter of permits, with four permits lets at most four philosophers try to eat at once. With five forks and four people reaching, at least one person always gets two forks.

Both fixes remove deadlock. Fairness is a separate question: an unlucky philosopher can still go hungry for a long time unless the scheme also takes turns.

> Five philosophers each need two shared forks; if all take the left one first, everyone waits in a cycle. Taking the lower-numbered fork first, or letting at most four sit down via a semaphore, breaks the cycle.
