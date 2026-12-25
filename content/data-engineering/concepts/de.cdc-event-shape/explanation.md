A **CDC event** (change data capture event) is a small record that describes one row change in a source database. Change data capture turns every insert, update and delete into one of these events, in the order the database made them.

Why care: "How are deletes represented in CDC?" is a common interview question, and applying events wrongly leaves the copy of the data silently out of date.

**The shape.** Most CDC tools emit roughly this:

```python
{"op": "u",                                   # c = insert, u = update, d = delete
 "before": {"id": 1, "name": "Asha", "city": "Pune"},
 "after":  {"id": 1, "name": "Asha", "city": "Mumbai"},
 "pos": 41}                                   # place in the source's change log
```

- **Insert** (`c`, for create): `before` is empty, `after` holds the new row.
- **Update** (`u`): both images, so you can see exactly what changed.
- **Delete** (`d`): `before` holds the removed row, `after` is empty. The delete is an event of its own; nothing disappears silently.

`pos` is the event's **position** in the database's change log: a number that only grows, so it tells you which change came later.

**Applying events downstream.** The loader keeps a target table in step with the source:

1. Insert or update: **upsert** the `after` image by key (insert the row, or update it if the key exists).
2. Delete: delete the row whose key is in the `before` image.
3. Store each row's last applied `pos`. Skip any event whose `pos` is not newer.

Step 3 matters because pipelines retry. The same event can arrive twice, or an older one can arrive late. Comparing positions makes applying an event **idempotent**: running it again changes nothing.

In batch loads, keep only the newest event per key, then run one `MERGE`: delete when the op is `d`, update when matched, insert when not matched.

**Hard or soft delete.** The target can remove the row (a hard delete) or keep it and mark it as deleted (a soft delete). That choice is its own concept; either way, the delete event is what triggers it.

> A CDC event carries the operation, the row before and after the change, and its log position. Inserts and updates upsert the after image by key, deletes remove the row by the before key, and comparing positions skips old or replayed events.
