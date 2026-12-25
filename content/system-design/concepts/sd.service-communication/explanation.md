Once an app is split into services, they must talk over the network. There are two basic styles, and choosing between them is a classic interview question.

**Synchronous: call and wait.** The caller sends a request and waits for the reply before it continues, usually over HTTP or gRPC (a fast way to call a function on another machine).

```python
# orders service, synchronous
resp = http.post("http://payments/charge", json={"order": 42, "amount": 30})
if resp.status_code == 200:      # waits here for the answer
    confirm(order)
```

**Asynchronous: publish an event.** The caller announces "this happened" to a **message broker**, a service that stores messages and delivers them to whoever subscribes. It does not wait for anyone to act on it.

```python
# orders service, asynchronous
broker.publish("order-placed", {"order": 42, "email": "ana@example.com"})
confirm(order)                   # carries on at once
# later, the email service reads the event and sends the receipt
```

**The difference is coupling**, how much one service depends on another being there.
- With a synchronous call, both services must be **up at the same time**. If the email service is down, the order request fails or hangs, even though the email could have waited. Chains make it worse: if A calls B calls C, any one of them being slow makes the whole request slow.
- With an event, the broker holds the message. If the email service is down, the event **waits** and is delivered when it recovers. Orders neither knows nor cares who listens, so new consumers (analytics, loyalty points) can be added without changing it.

**What events cost.**
- **Eventual consistency.** The receipt arrives a little later, not at once. The system is correct only after every consumer catches up.
- **Duplicates.** Brokers may deliver an event more than once, so consumers must be **idempotent**: handling the same event twice has the same effect as once.
- **Harder to follow.** There is no single call stack; you trace the flow through the broker.

**Rule of thumb.** Use a synchronous call when you **need the answer to continue**: is the payment approved? Is this user allowed? Use an event for work that **can happen later**: emails, search indexing, analytics. Most systems use both.

> Services talk synchronously, a request that waits for a reply, or asynchronously, events through a broker. Sync gives an immediate answer but couples availability; events decouple services and survive outages, at the cost of eventual consistency and duplicate handling.
