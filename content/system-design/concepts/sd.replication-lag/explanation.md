**Replication lag** is the delay between a change being saved on the leader and that change reaching a follower.

The **leader** is the database server that takes writes. A **follower** is a copy that receives the leader's changes and answers reads. With asynchronous replication the leader says OK before followers have the change, so for a moment they are behind.

**Why care.** Lag causes a classic bug: a user saves something, reloads, and their change seems to have vanished.

**A small example.**

```
1. user saves name = "Ana Silva"   -> leader stores it as change #42, answers OK
2. user reloads the profile        -> read goes to a follower at change #41
3. page shows "Ana"                -> old name; the user thinks the save failed
4. a moment later #42 arrives      -> the follower shows "Ana Silva"
```

**Why it happens.** Nothing is broken. The follower answers with what it has, and it simply has not received change #42 yet. Lag is usually short, but it grows when a follower is busy, far away, or recovering, and asynchronous replication sets no upper limit on it.

**The fix: read-your-writes.** The guarantee you want is narrow: a user always sees **their own** writes. Other users seeing the change a moment later is usually fine. Two common ways to get it:

- **Route the writer's reads to the leader for a while.** After a user writes, send that user's reads to the leader for a short period, for example a minute. Everyone else keeps reading followers.
- **Remember the position of the last write.** Store the change number of the user's last write (#42) in their session. A follower may answer only if it has applied #42; otherwise the read goes to the leader or waits.

A simpler, narrower version: read data the user can edit, such as their own profile, from the leader always, and everything else from followers.

**Lag is not data loss.** The change is safe on the leader. The follower is only behind, and it catches up.

> "With asynchronous followers, a read right after a write can hit a lagging copy and return old data. I'd guarantee read-your-writes by sending the writer's reads to the leader for a short time, or only to a follower that has caught up to their last write."
