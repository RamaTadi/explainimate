When you pick a concert seat, the site gives you a few minutes to pay before anyone else can take it. That is a **reservation hold**: the seat is reserved for one buyer, but only for a limited time.

**Why not just book on payment?** Paying takes minutes. If the seat stayed open, two people could both reach the payment page for seat 12A and one would be charged for a seat they cannot have. If instead the seat were locked until payment, a buyer who closes the tab would keep it locked forever.

**The hold: one atomic conditional update.** Each seat row has a status, a holder and a `hold_until` time. Taking a hold is a single statement that only succeeds if the seat is free, or if its previous hold has already expired:

```sql
UPDATE seats
SET status = 'held', held_by = 'ana',
    hold_until = now() + interval '10 minutes'
WHERE id = '12A'
  AND (status = 'available' OR (status = 'held' AND hold_until < now()));
-- 1 row updated: Ana holds 12A.  0 rows: someone else has it.
```

The database applies the check and the change together, so when Ana and Bo click at the same moment, exactly one update matches. Bo's matches 0 rows and he is asked to pick another seat.

**Confirm or expire.** When Ana's payment succeeds, a second conditional update books the seat, but only if the hold is still hers and still valid:

```sql
UPDATE seats SET status = 'booked'
WHERE id = '12A' AND held_by = 'ana'
  AND status = 'held' AND hold_until > now();
```

If Ana abandons, nothing needs to run. The `hold_until` time passes, and the next hold attempt treats the seat as free, because the condition checks the time. The **expiry itself releases the seat**. Many systems also run a periodic sweep to reset expired holds for display, but correctness never depends on it.

**Late payments.** If Ana's payment arrives after her hold expired and Bo already holds the seat, the confirm matches 0 rows. The app must not book it: it refunds Ana, or better, re-checks the hold just before charging.

The same pattern works in a key-value store: `SET seat:12A ana NX EX 600` sets the key only if it does not exist (`NX`) and deletes it after 600 seconds (`EX`).

> Hold a seat with one atomic conditional update that succeeds only if it is free or its hold expired, and store an expiry time. Payment confirms only if the hold is still yours and unexpired; abandoned holds release themselves when the time passes.
