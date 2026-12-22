The **transactional outbox** solves a common bug: a service must save data and also announce it to other services, and a crash between the two leaves them disagreeing.

Why care: "how do you update a database and publish an event reliably?" is a frequent interview question, and the naive answer loses events in production.

**The dual write problem.** Placing an order means two writes to two separate systems:

```python
db.insert("orders", order)               # write 1: database
broker.publish("OrderPlaced", order.id)  # write 2: broker
```

If the process crashes between the two lines, the order exists but no event was sent. Email and shipping never hear about it, and nothing retries. Swap the lines and the failure flips: an event announces an order that was never saved. No single transaction can cover a database and a separate broker.

**The fix: put the event in the database too.**

```python
with db.transaction():
    db.insert("orders", order)
    db.insert("outbox", {"id": 91, "type": "OrderPlaced", "sent": False})
```

A **transaction** commits all of its writes or none of them. So the order row and its event row now always agree: both exist, or neither does.

**The relay.** A separate process, the **relay**, keeps reading unsent rows from the `outbox` table. For each one it publishes the event to the broker, then marks the row sent. If the broker is down, rows simply wait. Instead of polling the table, the relay can also follow the database's change log, but the idea is the same.

**What is still possible: duplicates.** If the relay publishes event 91 and crashes before marking it sent, it publishes 91 again after restarting. So delivery is **at-least-once**: never lost, sometimes repeated. Consumers handle this by recording the event ids they have processed and skipping repeats. Doing a repeat safely like this is called being **idempotent**.

**Trade-offs.**
- Events arrive slightly later, after the relay picks them up.
- The outbox table grows, so delete or archive sent rows.
- The relay must preserve order if consumers need it, for example publishing rows in id order.

> You can't write a database and a broker atomically. I write the event into an outbox table in the same transaction as the data, and a relay publishes unsent rows afterwards. Delivery is at-least-once, so consumers deduplicate by event id.
