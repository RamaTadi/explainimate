A **timeout** is the longest time a caller will wait for an answer before giving up. Every call over the network needs one.

Why care: without timeouts, one slow or stuck service can freeze every service that calls it. "Why must every network call have a timeout?" is a common interview question.

**What goes wrong without one.** A checkout server has a few **worker threads**: workers that each handle one request at a time. To charge a card, a thread calls the payment service and waits for the reply. Now the payment service **hangs**: it accepts the connection but never answers.

```python
requests.post(PAYMENT_URL, json=order)             # waits forever
requests.post(PAYMENT_URL, json=order, timeout=2)  # gives up after ~2 s
```

With the first line, each checkout thread waits forever. A few checkouts later, every thread is stuck. Then a request for the home page, which has nothing to do with payments, finds no free thread. One hung dependency has taken down the whole server. Waiting is not free: each waiting request holds a thread, memory and a connection.

**With a timeout.** After 2 seconds the call raises an error. The code catches it, tells the user "payment unavailable, try again", and the thread is free for the next request. The failure stays small and fast instead of spreading.

**Choosing the value.**
- **Longer than a normal slow answer**, so healthy calls are not cut off. Look at how long real calls take; most finish well inside the limit.
- **Shorter than whoever waits on you.** If the user gives up after 5 seconds and the gateway after 4, the payment call should stop well before that. Inner timeouts are shorter than outer ones.

**A timeout does not mean failure.** It means you stopped waiting. The payment service may still have charged the card. So after a timeout, retry only if the call is safe to repeat, for example with a key that makes duplicates harmless, or check the status first.

Many libraries, including the popular Python `requests` library, have **no timeout by default**, so you must set one on every call.

> Every network call needs a timeout, because a hung dependency otherwise ties up threads until the whole service stops. I set it above normal latency and below the caller's deadline, and treat a timeout as "outcome unknown", not "failed".
