A **DynamoDB stream** is an ordered log of every change made to the items in one table. Turn it on, and each insert, update or delete adds one **stream record** describing that change.

Why care? Apps often need to react to data changes: send a welcome email when a user signs up, keep a search index or cache up to date. Streams let you do that without making the app write to two places.

**The problem streams solve.** Without a stream, the app writes the new user to the table and then calls the email service itself. This is a **dual write**. If the second call fails, the user exists but never gets the email, and nothing retries it.

**How a stream works**
- Every change produces exactly one record: `INSERT`, `MODIFY` or `REMOVE`, with the item's key. You choose whether it also carries the item's old values, new values or both.
- Records for the same item appear **in the order the changes happened**.
- Records are kept for 24 hours, then dropped.
- Lambda reads the stream as a **poll-based** source: its poller fetches records in batches and calls your function with each batch.

```python
def handler(event, context):
    for r in event["Records"]:
        if r["eventName"] == "INSERT":
            new = r["dynamodb"]["NewImage"]   # values come typed: {"S": "..."} is a string
            send_welcome_email(new["email"]["S"])
```

Now the app does one thing: write to the table. The change record comes from DynamoDB itself, and Lambda keeps retrying it until your code succeeds.

**Watch out for**
- **A failing batch blocks.** Lambda retries the same batch, and later records from that part of the stream wait behind it. Set a retry limit and a failure destination so one bad record cannot stall everything.
- **Duplicates.** A retried batch is processed again, so make the handler **idempotent**: running it twice has the same effect as once.
- Streams are for reacting to changes, not for long-term history; copy records elsewhere if you need them for longer.

> A DynamoDB stream is an ordered, 24-hour log of item changes. Lambda polls it in batches, so I can react to inserts, updates and deletes, for example emails or search indexing, without dual writes. I keep handlers idempotent and set retry limits so one bad record cannot block the stream.
