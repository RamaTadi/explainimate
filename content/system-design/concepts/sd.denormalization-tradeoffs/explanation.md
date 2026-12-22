**Denormalization** means storing copies of data where it is read, so that frequent reads don't need a join.

**Why care:** at scale, joins are often the slowest part of a hot read path. Copying data removes the join, but moves the cost to writes. Interviewers want to hear both halves.

**The smallest example.** A normalized design stores each fact once. The author's name lives only in `users`, and posts point to it:

```text
users              posts
id | name          id | user_id | text
1  | Ana           p1 | 1       | hello
2  | Ben           p3 | 1       | lunch?
```

Every feed read joins posts to users to get the name. When the tables are huge, or live on different servers, that join is an extra trip on every read.

Denormalized, each post carries a copy of the name:

```text
posts
id | author_name | text
p1 | Ana         | hello
p3 | Ana         | lunch?
p4 | Ana         | gym at 6
```

Now a feed read touches **one table, with no join**.

**The cost is on writes.** When Ana renames herself to "Ana K", `users` changes one row, but **every post she wrote must be rewritten too**. A popular user with a million posts means a million writes for one rename. If the update stops halfway, the copies **disagree**: some posts say "Ana K", others still say "Ana". Copies also take more storage.

**The rule of thumb.** Denormalize when:

- reads far outnumber writes,
- the join is the measured slow part,
- the copied field rarely changes.

Avoid it when the copied value changes often, or when copies must never disagree, like an account balance.

Keep one **source of truth**: the single place the real value lives (here, `users`). Update the copies from it, often in the background, and accept that they may be stale for a short time.

> Denormalization stores copies of data where it is read, so reads skip joins. The cost moves to writes: every copy must be updated, and copies can briefly disagree. Use it for read-heavy data that rarely changes, with one source of truth.
