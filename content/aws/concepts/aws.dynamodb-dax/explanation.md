**DAX** (DynamoDB Accelerator) is an in-memory cache built only for DynamoDB. It sits between your app and the table and accepts the **same API calls**, so you swap the client instead of writing cache code.

**Why care:** DynamoDB reads already take a few milliseconds. Interviewers ask when you would still add DAX, and the answer shows whether you understand read patterns.

**The change to your code** is the client, nothing else:

```python
from amazondax import AmazonDaxClient
dax = AmazonDaxClient.resource(endpoint_url=DAX_ENDPOINT)
table = dax.Table("products")          # same calls as boto3
table.get_item(Key={"product_id": "p7"})
```

**How reads work.** For a normal (eventually consistent) read, DAX checks its memory. A **hit** returns in **microseconds** (millionths of a second), and the table is not touched. A **miss** reads the table, keeps a copy, then returns it.

**How writes work.** DAX is **write-through**: a write goes through DAX to the table first, and only then does DAX update its copy. The table stays the source of truth.

**When it helps.**
- Read-heavy traffic that repeats the same items: product pages in a flash sale, game state, a popular profile.
- A hot key that is read far more than written: DAX absorbs those reads, so they stop piling onto one partition.
- Fewer table reads also means fewer read units to pay for.

**When it does not.**
- **Write-heavy** workloads: every write still lands on the table.
- **Strongly consistent** reads (guaranteed to see the latest write): DAX passes them straight to the table without caching.
- Reads that rarely repeat: almost every read is a miss.
- Data that is not in DynamoDB: use ElastiCache instead.

**DAX vs ElastiCache.** DAX caches DynamoDB with no cache code. ElastiCache caches anything, but your app manages it: check, fill, delete.

> DAX is a DynamoDB-compatible, write-through, in-memory cache: swap the client and repeated eventually consistent reads drop from milliseconds to microseconds. Use it for read-heavy, repetitive access; it does nothing for writes or strongly consistent reads.
