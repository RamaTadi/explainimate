Every B-tree index ends in leaf entries. The question is what those leaves hold: **the rows themselves**, or **a pointer to the row**. That is the whole difference.

Why care: "clustered vs non-clustered index?" is one of the most asked index questions, and the answer explains why primary-key lookups are so fast in MySQL and SQL Server.

```sql
CREATE TABLE customers (
  id   INTEGER PRIMARY KEY,   -- clustered index (MySQL InnoDB, SQL Server)
  name VARCHAR(50),
  city VARCHAR(50)
);
CREATE INDEX idx_city ON customers (city);  -- non-clustered index
```

**Clustered index: the table is the index.** In MySQL's InnoDB storage engine and, by default, in SQL Server, the primary key is a **clustered index**: the B-tree's leaf level holds the complete rows, stored in `id` order. `WHERE id = 3` walks down the tree and finds Chen's whole row in the leaf: one lookup. A range like `id BETWEEN 2 AND 3` is fast too, because neighbouring ids sit next to each other.

Rows can be physically sorted only one way, so a table has **at most one** clustered index.

**Non-clustered index: key plus pointer.** `idx_city` is a separate B-tree. Its leaves hold each city with a pointer to the row; in InnoDB the pointer is the row's primary key. `WHERE city = 'Pune'` finds the two Pune entries, reads ids 1 and 3, then looks each id up in the clustered index to fetch the name. That is **two lookups per row**. A table can have many non-clustered indexes. The second lookup is skipped only when the index already holds every column the query needs.

**Choosing the clustered key.** Keep it narrow (every non-clustered index copies it) and ever-increasing, like an auto-increment id, so new rows go at the end. A random key, such as a random UUID, lands in the middle of the tree and forces pages to split.

**PostgreSQL is different.** It has no clustered index that stays sorted. Rows live in a **heap**: table storage in no particular order. Every index, the primary key's included, is a separate B-tree pointing to the row's location.

> "A clustered index stores the rows themselves in key order, so there is one per table and key lookups and ranges are fast. A non-clustered index stores key plus pointer, so it needs a second lookup for the rest of the row. InnoDB and SQL Server cluster on the primary key; PostgreSQL keeps a heap and all its indexes are non-clustered."
