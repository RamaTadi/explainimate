An **index** is a separate, sorted list of a column's values, where each value points to the row that holds it. It lets the database jump to matching rows instead of reading the whole table.

Why care: "what is an index and why use it?" is one of the first database interview questions, and indexes are the most common fix for a slow query.

**The book analogy.** To find "B-tree" in a 400-page book, you could read every page. Or you turn to the index at the back: terms in alphabetical order, each with a page number. Because the list is sorted, you find the term in seconds, then jump to page 212.

```sql
SELECT * FROM customers WHERE email = 'gus@mail.com';

CREATE INDEX customers_email_idx ON customers (email);
```

**Without an index**, rows are stored in no useful order. The database must read every row and check its email. This is a **full table scan**: with a million rows, it reads a million rows.

**With an index on email**, the database keeps a second structure: every email in sorted order, each with the location of its row. It finds `gus@mail.com` in a few steps, because the list is sorted, then reads just that one row.

**What does not change.** The query text and its result stay exactly the same. The index only changes *how fast* the rows are found. The database decides by itself whether using the index is worth it.

**What it costs.**
- **Storage:** the index is an extra copy of the column.
- **Slower writes:** every `INSERT`, `DELETE`, or `UPDATE` of the indexed column must update the index too, just as a book's index must be redone when pages change.

So you index columns you often search (`WHERE`), join on, or sort by, not every column. In PostgreSQL a primary key or UNIQUE constraint creates an index automatically.

> An index is a sorted copy of a column with pointers to the rows, like a book's index. It turns a full table scan into a quick lookup, speeding up reads at the cost of storage and slower writes, without changing results.
