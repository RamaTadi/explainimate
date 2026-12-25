In an **event-driven architecture**, services do not call each other to get things done. A service announces what happened, an **event** such as `OrderPlaced`, and any service that cares reacts to it.

Why care: it is how large systems stay loosely connected, and "what is event-driven architecture?" is a common interview question.

**Direct calls first.** When an order is placed, the orders service calls payments, inventory and email, and waits for each answer:

```python
def place_order(order):
    payments.charge(order)
    inventory.reserve(order)
    email.send_receipt(order)   # email down -> the order fails
```

Orders has to know every service that cares. If email is down, the order fails. When a new team wants analytics, someone edits and redeploys orders.

**Events instead.**

```python
def place_order(order):
    save(order)
    broker.publish("orders", {"type": "OrderPlaced", "order_id": order.id})
```

The **event broker** is the pub/sub system that stores events in a topic and delivers a copy to every subscriber. Payments, inventory, email and analytics each subscribe to the `orders` topic and react in their own time. Orders does not know who is listening.

**What changes.**
- **Adding a reaction is free.** Analytics just subscribes; orders is untouched.
- **Failures stay local.** If email is down, the order still succeeds. The event waits in the broker, and email catches up later.
- **Chains form.** Payments reacts to `OrderPlaced` and publishes `PaymentSucceeded`, which shipping reacts to. Events are named in the past tense because they record facts, not commands.

**What it costs.**
- No single place shows the whole flow, so you need good logging and tracing to follow one order through the services.
- Results arrive a little later. The receipt is sent "soon", not inside the request. This is **eventual consistency**: everything agrees after a short delay.
- Brokers may deliver an event more than once, so consumers must handle duplicates.

**When to use which.** Use events for side effects that can happen a moment later: emails, analytics, updating other services. Use a direct call when the caller needs the answer to continue, such as checking a password before logging in.

> In event-driven architecture, services publish events about what happened and others subscribe and react, so producers never call or know their consumers. It decouples services and isolates failures, at the cost of harder tracing and eventual consistency.
