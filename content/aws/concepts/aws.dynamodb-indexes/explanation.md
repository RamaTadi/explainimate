A DynamoDB Query only works through the table's key. A **secondary index** gives you a second key: it is a copy of the table's items, kept up to date automatically, arranged under a different key, so another question becomes a Query instead of a Scan.

**Why care:** "GSI vs LSI" and "when would you add a GSI?" are standard DynamoDB interview questions.

**Example.** An `orders` table has partition key `customer_id` and sort key `order_date`. "Which orders contain product p9?" can only be a Scan. Add an index keyed by `product_id`:

```python
table.query(IndexName="by-product",
            KeyConditionExpression=Key("product_id").eq("p9"))
```

**Global secondary index (GSI).**
- Any partition key and optional sort key, such as `product_id`.
- Can be added or removed at any time.
- Updated **asynchronously**: a moment after each table write, DynamoDB copies the change into the index. So reads from a GSI are **eventually consistent**: a fresh write may not show up for a short time.

**Local secondary index (LSI).**
- Same partition key as the table, different sort key. Example: `customer_id` + `total`, to list one customer's orders by price.
- Must be created **with the table**; it cannot be added later.
- Stored alongside the table's own items, so it supports strongly consistent reads (guaranteed to see the latest write).

**What indexes cost.** Every write to the table that touches indexed attributes also writes the index, so you pay extra write capacity and storage. You choose which attributes are copied in, called the **projection**: just the keys, a chosen few, or all.

**Rule of thumb.** List the app's questions first. Each frequent question the table key cannot answer gets a GSI. Reach for an LSI only when you need a second sort order within the same partition key and strongly consistent reads.

> A secondary index is an automatically maintained copy of the table under a different key, so another access pattern becomes a Query. A GSI uses any key, can be added any time and is eventually consistent; an LSI keeps the partition key, changes the sort key and must be created with the table.
