**Metadata** is data about data: not the rows themselves, but facts describing them, such as a table's columns, owner and last update. A **data catalog** is a searchable list of every dataset with its metadata, like a library catalogue for tables.

Why care: a data lake quickly fills with tables like `orders_v2_final`, `orders_clean` and `tmp_orders_jan`. Without metadata nobody knows which one is right, so people guess, or build yet another copy. "What is metadata?" and "What is a data catalog?" are common fresher questions.

**Two kinds of metadata.**
- **Technical metadata** is collected automatically by reading the storage: column names and types, row count, file location, when it was last updated.
- **Business metadata** is written by people: a plain description ("one row per paid order, duplicates removed"), the **owner** (the team responsible for it) and tags such as `sales` or `certified`.

**The smallest example.** An analyst needs orders and searches the catalog for "orders":

```text
table            description                   owner        updated
orders_clean     clean paid orders             orders team  1 hour ago
orders_v2_final  old, replaced                 orders team  8 months ago
tmp_orders_jan   -                             -            11 months ago
```

The answer is obvious now: `orders_clean` has a description, an owner who can answer questions, and fresh data. The others are stale or nobody owns them. (Illustrative listing.)

**How a catalog stays useful.**
1. A scheduled job, often called a **crawler**, scans the lake and warehouse and refreshes the technical metadata, so new tables appear on their own.
2. Every important table gets a named owner who keeps its description and tags correct.
3. Old tables are marked as replaced or deleted, so search results stay trustworthy.

A catalog that is never updated is worse than none: it confidently points people at the wrong table.

> Metadata is data about data: technical facts such as schema, size, location and freshness, collected automatically, plus business facts such as description, owner and tags, written by people. A data catalog makes that searchable so people find the right dataset and know whether to trust it.
