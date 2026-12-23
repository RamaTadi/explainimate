Every DynamoDB item has a **primary key**, and it does two jobs. The **partition key** decides *where* the item is stored. The optional **sort key** decides its *order* among items that share the partition key.

**Why care:** key design is the whole performance story in DynamoDB. A poor partition key makes a fast table throttle.

**Example.** An `orders` table with partition key `customer_id` and sort key `order_date`:

```python
table.put_item(Item={"customer_id": "c42", "order_date": "2026-12-03", "total": 30})
table.put_item(Item={"customer_id": "c42", "order_date": "2026-11-20", "total": 12})
table.put_item(Item={"customer_id": "c7",  "order_date": "2026-12-05", "total": 99})
```

**How the partition key places an item.** DynamoDB splits a table into **partitions**: slices of storage, each served by its own group of machines. It feeds the partition key into a **hash function**, a formula that turns any value into a scrambled number. That number picks the partition. The same value always gives the same number, so every `c42` order lands in the same partition.

**How the sort key orders them.** Inside the partition, items with the same partition key are kept **sorted by the sort key**. So "c42's orders in December" is one neat slice that DynamoDB reads in a single request.

**Simple or composite.** A key with only a partition key is **simple**: each value is one item, like `user_id`. A key with both is **composite**: the *pair* must be unique, so one customer can have many orders.

**What makes a good partition key.** Many distinct values, used evenly: user ids, order ids, device ids. A key with few values, or one value that gets most of the traffic (a celebrity's id, today's date), sends that work to one partition. That is a **hot partition**: it gets throttled (requests refused) while other partitions sit idle.

> The partition key is hashed to choose the partition that stores the item; the sort key orders items that share a partition key, so ranges are cheap. Pick a partition key with many values and even traffic, or you get a hot partition.
