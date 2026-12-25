A game leaderboard must do three things fast, for millions of players: **update** a score, show the **top 10**, and tell any player their **rank** ("you are 48,213th").

**The naive way** keeps scores in a database table and asks on every request:

```sql
SELECT name, score FROM scores ORDER BY score DESC LIMIT 10;
SELECT COUNT(*) FROM scores WHERE score > 80;   -- my rank
```

An index on `score` can make the top 10 quick, but the rank query must count everyone above you, and that work grows with the number of players. Thousands of players asking for their rank every second becomes expensive.

**A sorted set keeps the order for you.** Key-value stores such as Redis (an in-memory store) offer a **sorted set**: a collection of unique members, each with a numeric score, kept in score order at all times. The store maintains an index structure alongside it, so finding a member's place takes about **log n** steps, where n is the number of members. For a million players that is around 20 steps.

```python
r.zadd("board", {"ana": 120, "bo": 95, "cy": 80})
r.zincrby("board", 30, "bo")           # bo: 95 -> 125, moves to the top
r.zrevrange("board", 0, 2, withscores=True)
# [(b'bo', 125.0), (b'ana', 120.0), (b'cy', 80.0)]
r.zrevrank("board", "cy")              # 2  (0-based, so 3rd place)
```

- **Update**: adding points moves the member to its new place in log n steps. Nothing else is re-sorted.
- **Top N**: the members are already in order, so the store reads the first N.
- **Rank**: the store finds the member and knows how many are ahead of it, again in log n steps, without counting everyone.

**Where it fits.** The sorted set lives in memory, which makes it fast but not the safest home for data. A common design keeps scores in the database as the source of truth and the sorted set as a fast copy, rebuilt from the database if the cache is lost. One sorted set handles millions of members on one machine.

> A leaderboard is a sorted set: members kept ordered by score on every write, so updating a score, reading the top N and finding a player's rank each take about log n steps instead of sorting or counting the whole table per request.
