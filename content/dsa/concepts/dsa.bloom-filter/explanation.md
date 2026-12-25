A **Bloom filter** is a tiny structure that answers "have I seen this item?" with either **definitely not** or **maybe**. It never stores the items themselves, only bits.

Why care: it is the classic answer to "check membership in a huge set with little memory", and interviewers ask why it can be wrong in one direction only.

**The parts.**
- A **bit array**: m slots, each 0 or 1, all 0 at the start.
- **k hash functions**: each turns an item into one slot number. Here k = 2.

**Adding** an item sets the slot each hash function picks to 1. **Checking** an item looks at those same slots.

```text
12 bits, 2 hash functions (slot numbers are illustrative)
add "cat"   -> slots 1, 6   set to 1
add "dog"   -> slots 3, 9   set to 1
add "emu"   -> slots 6, 10  set to 1 (6 was already 1)

check "fox" -> slots 3, 5   slot 5 is 0  -> definitely not
check "cat" -> slots 1, 6   both 1       -> maybe (it was added)
check "owl" -> slots 1, 9   both 1       -> maybe, but owl was never added!
```

**Why "definitely not" is always right.** Adding an item sets all of its slots to 1, and slots never go back to 0. So if any slot is 0, the item was never added. A Bloom filter has **no false negatives**.

**Why "maybe" can be wrong.** Slots are shared. "owl" finds slot 1 set by "cat" and slot 9 set by "dog", so it looks present. That is a **false positive**. The more items you add, the more slots are 1, and the more often this happens. More bits per item lowers the rate, so you size the array for how many items you expect and how many false positives you can accept.

**Why you cannot delete.** Clearing "cat"'s slots would also clear slot 6, which "emu" needs. Then "emu" would read as absent, a false negative.

**When to use it.** Put it in front of a slow lookup, such as a disk read, a database query or a network call. "Definitely not" skips the slow lookup entirely. "Maybe" pays for the real lookup to confirm. A set would give exact answers, but it must store every item; the filter stores a few bits per item.

> "A Bloom filter is a bit array plus k hash functions. Adding sets k bits; a query checks them. Any 0 means definitely not, all 1s means maybe, because other items can set the same bits. No false negatives, some false positives, no deletes, tiny memory."
