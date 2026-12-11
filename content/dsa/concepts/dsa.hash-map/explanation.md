A **hash map** stores **key-value pairs**, such as a name and an age, and finds the value for a key in constant time on average. Python's `dict` and Java's `HashMap` are hash maps.

It is the most used data structure in interviews: "how does a HashMap work?" is asked constantly, and many fast solutions are just "put it in a map".

```python
ages = {}                 # an empty hash map
ages["ann"] = 31          # put
ages["bob"] = 25
print(ages["bob"])        # get -> 25
ages["bob"] = 99          # put on an existing key replaces the value
print(ages.get("dan"))    # None: not stored
```

**What is inside.** An array of **buckets** plus a hash function. The hash function turns a key into a number; `hash(key) % number_of_buckets` turns that number into an array index.

**put(key, value).** Compute the index from the key. Go straight to that bucket. If that same key is already stored there, replace its value. Otherwise store the new pair there.

**get(key).** Do the exact same calculation. The same key always gives the same index, so you land on the bucket where it was stored. Compare the stored key with the one you asked for using `==`. If they are equal, return the value. If not, the key isn't in the map. The comparison matters because a different key can land on the same bucket.

**Why this is O(1).** Computing the hash of a key and indexing into an array take the same time whether the map holds ten entries or ten million. Nothing else is scanned. A plain list of pairs would compare entries one by one: **O(n)**.

**Why "on average".** Sometimes two different keys land in the same bucket. This is a **collision**, and then that bucket holds more than one entry to check. The map also grows its array before it gets crowded so that buckets stay short. With a reasonable hash function, collisions stay rare and the average stays O(1). The next lessons cover collisions and growing.

> "A hash map is an array of buckets plus a hash function. put and get both compute hash(key) % buckets, jump to that one bucket and compare keys with ==, so they are O(1) on average, independent of size. Collisions are why it is average, not guaranteed."
