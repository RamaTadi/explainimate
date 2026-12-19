**Reconciliation** means checking that the data in the target matches the data in the source, by computing the same summary numbers on both sides and comparing them.

Why care: a load can finish "successfully" and still lose or double rows. "How do you verify the target matches the source?" is a classic interview question.

**The smallest example.** Yesterday's orders were copied from the app database (the **source**) to the warehouse (the **target**). Run the same queries on each side:

```sql
SELECT COUNT(*), SUM(amount), COUNT(DISTINCT id)
FROM orders WHERE order_date = '2026-12-18';
-- source:  6   680   6
-- target:  6   645   5    <- mismatch
```

The row counts agree, yet the sums do not. Order 4 never arrived, and order 2 was loaded twice, so the count stayed at 6.

**The three usual checks.**
- **Row count**: catches whole batches lost or loaded twice.
- **Checksum**: one number computed from all the values, so any lost, doubled or changed value almost always changes it. The simplest is `SUM` of an amount column; a stronger one hashes each row (turns it into a short fingerprint) and combines the fingerprints.
- **Distinct key count**: catches duplicates that hide a missing row.

**Finding the exact rows.** Once a number disagrees, compare the keys themselves, for example in Python:

```python
from collections import Counter
src_ids = [1, 2, 3, 4, 5, 6]
tgt_ids = [1, 2, 2, 3, 5, 6]
print(set(src_ids) - set(tgt_ids))                       # {4}  missing
print([i for i, n in Counter(tgt_ids).items() if n > 1])  # [2]  doubled
```

**Good habits.**
1. Reconcile after every load, per day or partition, so a mismatch points to one small slice.
2. Compare a closed time window: rows still arriving in the source make live numbers differ for harmless reasons.
3. Store each result and alert on a mismatch, instead of only printing it.

> I reconcile by running the same aggregates on source and target for the same window: row count, a checksum such as the sum of amounts, and the distinct key count. If any differ, I compare keys to find missing or duplicated rows.
