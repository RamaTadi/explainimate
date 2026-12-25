An operation is **idempotent** if doing it twice has the same effect as doing it once.

Why care: networks lose replies, so clients retry. If the operation is not idempotent, a retry can charge a card twice.

**Which HTTP methods are idempotent.**
- `GET /users/7` only reads. Twice changes nothing.
- `PUT /users/7` with `{"name": "Ana"}` sets the name. Twice, the name is still Ana.
- `DELETE /users/7` deletes. Twice, the user is still deleted.
- `POST /payments` with `{"amount": 50}` creates a new payment each time. **Not idempotent.**

Setting something to a value is idempotent; adding to it or creating something is not.

**The problem.** A checkout app sends `POST /payments` for $50. The server charges the card, but the reply is lost. The app sees a timeout and cannot tell whether the charge happened. It retries, the server treats the retry as a new payment, and the customer pays $100.

**The fix: an idempotency key.** The client creates one unique key per payment it intends to make and sends it with the request. Retries of that payment reuse the same key.

```http
POST /payments
Idempotency-Key: a1f9
{"amount": 50}
```

The server keeps a table of keys it has handled:

1. Look up the key. Not found: charge the card, then save the key with the response, `201 payment p77`.
2. Found: do **not** charge again. Return the saved response.

So the retry gets the same answer as the original, and the card is charged once.

**Details that matter.**
- Save the key and the charge in the **same database transaction**, so a crash cannot record one without the other.
- If a retry arrives while the first request is still running, make it wait or tell it to try again shortly, so the two cannot both charge.
- A genuinely new payment gets a **new** key. Keys can expire after a period long enough to cover retries.

You can also design operations to be naturally idempotent, for example "set order 9 to PAID" instead of "add $50 to the balance".

> An operation is idempotent if repeating it has the same effect as doing it once. GET, PUT and DELETE are; POST is not. To make a payment safe to retry, the client sends an idempotency key, and the server stores it with the result and returns that saved result for repeats.
