A **hash function** turns a key, such as a word or a number, into an integer called its **hash**. A hash table then uses that number to pick a slot, or **bucket**, in an array.

This is the idea behind every hash map, set and dictionary. It lets a program jump straight to where a key belongs instead of searching for it.

```python
def toy_hash(key):                 # illustrative only: add up character codes
    return sum(ord(ch) for ch in key)

buckets = 8
print(toy_hash("cat"))             # 312   (99 + 97 + 116)
print(toy_hash("cat") % buckets)   # 0     -> bucket 0
print(toy_hash("dog") % buckets)   # 2     -> bucket 2
```

**From key to bucket in two moves.** First the hash function computes a number from the key. Our toy function adds up the character codes: every character is stored as a number, and `ord` gives it. Then `% buckets` takes the remainder after dividing by the number of buckets, which is always between 0 and 7 here. That remainder is the array index.

**Deterministic: same key, same bucket.** Hashing `"cat"` again gives 312 again, so it lands in bucket 0 again. This is what lets you find a key later: you don't search, you recompute. It also means two equal keys must always get equal hashes.

**A good hash spreads keys out.** Six keys, `cat`, `dog`, `ant`, `bee`, `yak` and `emu`, land in six different buckets with our toy hash. Now try a **bad** hash: the length of the word. Every three-letter key gets the same number, so all six pile into one bucket. Finding a key would mean scanning that pile one by one, which throws away the whole advantage.

**What makes a hash function good:**
- **Deterministic**: the same key always gives the same number.
- **Fast** to compute.
- **Spreads** different keys evenly across the buckets.

Two different keys can still land in the same bucket. That is a **collision**, and every hash table must handle it; a good hash just keeps collisions rare. Real hash functions mix the characters far more thoroughly than our toy, which, for example, gives `ant` and `tan` the same number. In practice you use the language's built-in one: Python's `hash()` or Java's `hashCode()`.

> "A hash function turns a key into a number; hash % bucket count picks the array slot, so a key's position is computed, not searched. A good hash is deterministic, fast, and spreads keys evenly; different keys can still collide."
