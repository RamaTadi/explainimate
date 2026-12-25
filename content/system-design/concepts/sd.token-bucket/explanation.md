A **token bucket** is a rate-limiting algorithm. Picture a bucket that holds up to a fixed number of tokens, its **capacity**. Tokens drip in at a steady **refill rate**. Every request must take one token. No token left, and the request is rejected, usually with HTTP 429 Too Many Requests.

Why care: it is the most common way APIs limit clients, and "explain the token bucket" is a classic interview question.

**Example.** Capacity 5, refill 1 token per second.

```python
b = TokenBucket(cap=5, rate=1)
print([b.allow() for _ in range(6)])
# [True, True, True, True, True, False]
time.sleep(3)
print([b.allow() for _ in range(4)])
# [True, True, True, False]
```

A quiet client has a full bucket, so a **burst** of 5 requests passes at the same instant. The 6th finds the bucket empty and is rejected. Three seconds later, three tokens have dripped back in, so three more requests pass.

**How it works.** The two settings do separate jobs:

- **Capacity** sets the largest burst allowed at once.
- **Refill rate** sets the sustained rate. Over a long time, a client can never average more than the refill rate, because every request costs a token and tokens arrive only that fast.

No timer is needed. On each request, the code adds `(seconds since the last request) × rate` tokens, caps the total at the capacity, then spends one if it can. So each client needs just two numbers: its token count and the time of its last request.

**Leaky bucket: the smoothing cousin.** A **leaky bucket** puts requests into a queue (a waiting line) of fixed size and lets them out at a constant rate, like water leaking from a hole. A burst does not pass at once; it waits in line and leaves evenly. A request is rejected only when the queue is full. Use it when whatever sits behind the limiter needs a steady flow, not bursts.

Rule of thumb: a token bucket allows short bursts up to a limit; a leaky bucket turns bursts into a smooth stream.

> A token bucket refills tokens at a steady rate up to a capacity, and each request spends one or is rejected. Capacity bounds the burst, the refill rate bounds the average. A leaky bucket queues requests and drains them at a fixed rate, smoothing bursts.
