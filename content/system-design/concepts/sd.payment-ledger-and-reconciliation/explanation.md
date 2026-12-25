Payment code has one job above all: never lose, invent or double-move money, even when servers crash and networks time out.

**The naive way breaks.** Storing a balance per account and running `balance = balance - 20` for Ana, then `+ 20` for the shop, has three problems. A crash between the two updates makes 20 dollars vanish. A retried request charges Ana twice. And afterwards nobody can tell how a balance got its value.

**A double-entry ledger.** Instead, keep an append-only table of **entries**. Every transfer writes at least two entries, one taking money out of an account (a **debit**) and one putting it in (a **credit**), and they must **sum to zero**. Both rows go in one database transaction, so either both exist or neither does.

```text
txn  account  amount
t1   ana      -20
t1   shop     +20      sum of t1 = 0
```

An account's balance is the sum of its entries. Because every transaction sums to zero, the sum of **all** entries is always zero; a nightly query that checks this catches bugs immediately. History is never edited. A refund is a new transaction with the opposite entries, so the ledger is a complete audit trail.

**Idempotency keys make retries safe.** The client sends a unique key with each payment request, say `k-91`. The server stores the key in the same transaction as the entries, under a unique constraint. If the network times out and the client retries with `k-91`, the second insert is rejected and the server returns the first result: one charge, not two. When the ledger change must also notify other services (send a receipt, update an order), the server writes an **outbox** row in that same transaction, and a relay publishes it afterwards, so the event is never lost or sent for a payment that did not happen.

**Reconciliation: trust, then verify.** Money also moves at an outside bank or card processor, and the two sides can disagree: a timeout left one side unsure, or a webhook (the provider's callback) never arrived. So every night a job compares the ledger with the bank's statement, line by line, by reference id:

```text
ref  ours  bank   result
r1   20    20     match
r3   50    -      missing at bank   -> investigate
r4   -     12     missing in ours   -> investigate
```

Mismatches are investigated and fixed with new correcting entries, never by editing old ones.

> Record money in an append-only double-entry ledger where every transaction's entries sum to zero and are written atomically. Make requests idempotent with stored keys, fix mistakes with reversing entries, and reconcile nightly against the bank's records.
