A **Bloom filter** is a tiny structure that answers "is this key in the set?" with either **"definitely not"** or **"maybe"**.

**Why care:** it lets a system skip expensive lookups for things that don't exist. Interviewers ask about it with caches, crawlers ("have I seen this URL?") and databases.

**How it works.** Start with an array of bits, all 0, and a few **hash functions**. A hash function turns a key into a number, here a position in the array; the same key always gives the same position. Illustrative example with 12 bits and 2 hash functions:

```text
add "alice"   -> positions 2, 7   -> set bits 2 and 7 to 1
add "bob"     -> positions 5, 10  -> set bits 5 and 10 to 1

check "carol" -> positions 3, 7   -> bit 3 is 0  -> definitely not
check "alice" -> positions 2, 7   -> both 1      -> maybe (true)
check "dave"  -> positions 2, 10  -> both 1      -> maybe (false!)
```

**Why "definitely not" is certain.** If carol had been added, bit 3 would be 1. It is 0, so carol was never added. A Bloom filter never says "no" to a key that is present.

**Why "maybe" can be wrong.** Dave was never added, but his bits were set by alice and bob. That is a **false positive**: the filter says maybe, but the answer is no.

**Trade-offs.**
- More bits per key means fewer false positives. About 10 bits per key gives roughly 1% false positives.
- You cannot remove a key from a plain Bloom filter: clearing its bits could erase bits other keys share. Rebuild it from the real data now and then instead.

**Where it fits.** Put one in front of a cache or database, loaded with every key that exists. A request for a key that gets "definitely not" is rejected immediately, without touching the cache or the database. This stops **cache penetration**: floods of requests for keys that don't exist, which miss the cache every time and hit the database.

> A Bloom filter is a bit array plus a few hash functions. Adding a key sets its bits; a lookup checks them. Any 0 means definitely not present; all 1s means maybe, with a small false-positive rate. It is used to skip lookups for missing keys.
