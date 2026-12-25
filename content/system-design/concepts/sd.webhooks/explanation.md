A **webhook** is an HTTP request that a provider sends to **your** server when something happens, instead of you asking it over and over.

Why care: payments, code hosting, chat and shipping services all notify you this way, and "webhook vs polling?" and "how do you handle webhooks reliably and securely?" are common interview questions.

**Polling vs webhooks.** To learn that a payment succeeded, you could **poll**: ask the provider "any news?" every few seconds. Most answers are "no", and news waits for the next poll. With a webhook you register a URL once, and the provider calls it the moment the event happens:

```
POST /hooks/payments
Signature: 5f2a9c...
{"id": "evt_81", "type": "payment.succeeded"}
```

Your server replies `200 OK` to say "received".

**Retries make repeats normal.** If your endpoint is down, slow or returns an error, the provider retries later, usually with growing waits. If your server handled the event but its `200` reply was lost, the provider cannot tell and sends the same event again. Deliveries can also arrive out of order.

**Anyone can call your URL.** It is public, so an attacker could post a fake "payment succeeded". Providers **sign** each request: they combine the body with a secret that only you and they know, using an **HMAC** (a keyed hash: a fingerprint of the body that only someone with the secret can produce). You recompute it and reject the request if it does not match.

**A reliable handler.**

```python
def handle_webhook(body, signature):
    expected = sign(SECRET, body)
    if not hmac.compare_digest(expected, signature):
        return 401                  # not the provider
    event = json.loads(body)
    if db.already_seen(event["id"]):
        return 200                  # duplicate
    db.save_for_processing(event)   # worker does the work
    return 200                      # reply fast
```

1. **Verify the signature** before trusting the body.
2. **Deduplicate by event id**, so a repeat has no effect: the handler is **idempotent**.
3. **Reply fast** and do slow work in the background, so you don't time out and trigger needless retries.

> A webhook is the provider calling my endpoint when an event happens, instead of me polling. Delivery is retried, so I verify the signature, deduplicate by event id, and acknowledge quickly, doing the real work in a background job.
