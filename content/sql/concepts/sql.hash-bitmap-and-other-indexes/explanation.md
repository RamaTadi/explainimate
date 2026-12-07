The **B-tree** is the default index because its entries are **sorted**: one structure serves `=`, ranges like `>` and `BETWEEN`, and `ORDER BY`. Other index types give up some of that to be better at one job.

Why care: "what types of index exist?" and "when would you use a hash index?" are common interview questions.

**Hash index: equality only.** A **hash function** turns a value into a bucket number. To find `customer_id = 3`, the database computes the bucket for 3 and jumps straight there. But neighbouring values land in unrelated buckets, so a hash index cannot answer `BETWEEN 2 AND 3` or help `ORDER BY`. Use it only for pure `=` lookups, typically on long values like tokens; a B-tree is usually just as fast and more flexible.

```sql
CREATE INDEX ON orders USING hash (customer_id);
```

**Bitmap index: bits per value.** Found in Oracle and warehouse engines. For each distinct value it keeps a **bit string** with one bit per row: 1 if the row has that value. `city = 'Pune' OR city = 'Austin'` becomes a bitwise OR of two bit strings, very fast. It suits **low-cardinality** columns (few distinct values) in read-mostly analytics tables, and suits busy tables badly, because one update changes shared bit strings. PostgreSQL has no stored bitmap index; it builds bitmaps on the fly to combine indexes.

**Full-text index: word → rows.** `LIKE '%refund%'` must read every row, because the word can be anywhere in the text. A full-text index, also called an **inverted index**, lists each word with the rows that contain it, like the index at the back of a book.

```sql
CREATE INDEX ON reviews USING gin (to_tsvector('english', body));
SELECT id FROM reviews
WHERE to_tsvector('english', body) @@ to_tsquery('english', 'refund');
```

**Partial index: only some rows.** Add a `WHERE` and only matching rows are indexed. If 1% of orders are refunded and you only ever search refunds, the index is a hundred times smaller and cheaper to maintain. Queries use it only when their condition matches its `WHERE`.

```sql
CREATE INDEX ON orders (ordered_on) WHERE status = 'refunded';
```

> "B-tree is the default because sorted order serves equality, ranges and sorting. Hash serves only equality; bitmap indexes combine low-cardinality conditions with fast bit operations in warehouses; full-text indexes map words to rows; partial indexes cover only rows matching a WHERE."
