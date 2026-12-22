A feed can hold millions of posts. Sending all of them in one response would be slow and wasteful, so an API returns a list one **page** at a time: a few items, plus a way to ask for the next few. That is **pagination**, and there are two common ways to do it.

**Offset pagination** counts positions: "skip this many, then give me this many".

```text
GET /posts?limit=3&offset=0   ->  posts 10, 9, 8
GET /posts?limit=3&offset=3   ->  the next 3 by position
```

In SQL that is `ORDER BY id DESC LIMIT 3 OFFSET 3`. It is simple, and a client can jump straight to page 50.

**The problem: positions move.** In a newest-first feed, suppose post 11 is published between your two requests. Every post shifts down one place. Skipping 3 positions now skips 11, 10 and 9, so the second page is 8, 7, 6: **post 8 appears twice**. A deleted post shifts things the other way, and you **skip** one. Large offsets are also slow, because the database still walks past every skipped row.

**Cursor pagination** remembers *where you stopped* instead of *how far you counted*. Each page comes with a **cursor**: a bookmark naming the last item you saw.

```text
GET /posts?limit=3          ->  posts 10, 9, 8    next_cursor = 8
GET /posts?limit=3&after=8  ->  posts 7, 6, 5
```

In SQL that is `WHERE id < 8 ORDER BY id DESC LIMIT 3`. New posts appear above the bookmark and never disturb it, so there are **no duplicates and no gaps**. With an index on `id`, the database jumps straight to the bookmark, so page 1,000 is as fast as page 1.

**The trade-off.**

- **Offset:** simple, numbered pages, jump anywhere. Breaks on changing data and slows down when deep.
- **Cursor:** stable and fast at any depth. You can only go to the next page (no "jump to page 50"), and the sort key must be unique, like an id.

Real APIs usually wrap the cursor in an opaque token string so clients don't build it themselves.

> APIs paginate to return large lists in small pages. Offset pagination skips N positions, so inserts or deletes cause repeats or gaps and deep pages are slow. Cursor pagination continues after the last item seen, so it is stable and fast, but only moves page by page.
