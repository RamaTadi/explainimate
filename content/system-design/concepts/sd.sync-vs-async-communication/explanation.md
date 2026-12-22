When one program asks another to do something, it has two choices: wait for the answer, or carry on and hear back later.

**Synchronous** ("at the same time") communication: the caller sends a request and **waits**, doing nothing else, until the reply arrives. A phone call works like this: you stay on the line until you get your answer.

**Asynchronous** ("not at the same time") communication: the caller hands the work off and **carries on** at once. The result arrives later, through a **callback** (the other side calls you back when it is done) or a notification. A text message works like this: you send it and get on with your day.

**An online shop's checkout shows both:**

```python
# synchronous: we need the answer before we can continue
receipt = payments.charge(order)          # waits until the card is charged
show_page(receipt)

# asynchronous: the user does not need to wait for this
email_queue.send({"order_id": order.id})  # returns immediately
show_message("Order placed! Your email is on its way.")
```

`email_queue` here is a **message queue**: a waiting list where messages sit until a worker picks them up.

**Why it matters.**
- With sync calls, the caller is **only as fast as the slowest service it waits on**. If the email service takes ten seconds, a synchronous checkout takes ten seconds. If it is down, checkout fails too.
- With async calls, the two sides are **decoupled**: the email service can be slow or briefly down, and messages simply wait until it catches up. Bursts of work are absorbed instead of piling up on the caller.

**The cost of async.** The result is not there yet, so you must design for "later": track the status, handle a failure after the user has left, and accept that things finish in the background. That is more moving parts than a simple call.

**Rule of thumb.** Make a call synchronous when the caller **needs the answer to continue** (charging a card, logging in, reading a page). Make it asynchronous when the work **can finish later** (emails, video processing, reports).

> Synchronous: the caller sends a request and waits for the reply, so it is slowed or broken by the callee. Asynchronous: it hands the work off and continues, getting the result later. Use sync when you need the answer now, async for work that can wait.
