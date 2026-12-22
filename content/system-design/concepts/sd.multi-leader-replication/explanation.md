**Multi-leader replication** lets several servers accept writes, usually one **leader** per data centre, and each leader copies its changes to the others in the background.

With a single leader, every write in the world travels to one place. A user on another continent waits for the round trip, and if that data centre goes down, nobody can write until a failover.

**Why care.** It is the standard answer to "users in many regions need fast writes", and its cost, write conflicts, is a favourite follow-up question.

**How it works.** Europe and the US each run a leader. A user writes to the nearest leader and gets a fast answer. Each leader then sends its changes to the other, asynchronously, the same way a leader feeds its followers. If one data centre fails, the other keeps accepting writes.

**The catch: write conflicts.** Two leaders can change the same record before hearing from each other.

```
Europe leader:  title = "Q3 plan"      (Ana's edit)
US leader:      title = "Q3 roadmap"   (Bo's edit, same moment)
after syncing, each applies the other's edit last:
Europe -> "Q3 roadmap"     US -> "Q3 plan"     the copies disagree
```

A single leader never has this problem, because it puts every write in one order. Multi-leader needs a rule that every leader applies the same way.

**Resolving conflicts.**

- **Last write wins**: each write carries a timestamp and every leader keeps the newest. Simple, but the other edit is silently lost, and clocks on different machines never agree exactly.
- **Avoid conflicts**: give each record a **home leader**, for example a user's own data always goes to their region's leader. Edits to one record then never meet.
- **Keep both versions** and let the app merge them or ask the user, like a sync-conflict prompt.

**When to use it.** Users in several regions who need fast local writes, a region that must keep working alone, and offline-capable apps, where every device acts as a leader and syncs later. If one region is enough, a single leader is far simpler.

> "Multi-leader replication lets each region accept writes locally and sync asynchronously: fast writes and region-level resilience. The price is conflicting writes to the same record, so you avoid them with a home leader per record or resolve them with last-write-wins or a merge."
