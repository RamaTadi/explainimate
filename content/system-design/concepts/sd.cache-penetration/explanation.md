**Cache penetration** happens when many requests ask for keys that **don't exist**. The cache never holds an answer for them, so every request goes straight through to the database.

**Why care:** a cache is supposed to protect the database. Penetration quietly removes that protection, and a bug, a scraper or an attacker can use it to overload the database.

**Why it happens.** With cache-aside, the app checks the cache first. On a miss it reads the database and stores the result in the cache, so the next request is a hit. But a missing key returns nothing, so nothing is stored:

```text
GET /users/42      -> cache miss -> DB: Ann      -> cached, next time a hit
GET /users/999999  -> cache miss -> DB: not found -> nothing cached
GET /users/999999  -> cache miss -> DB again ...  every single time
```

Send thousands of such requests, each with a different made-up id, and they all land on the database.

**Fix 1: cache the "not found".** When the database says a key does not exist, store a marker meaning "nothing here" in the cache, with a short **TTL** (time to live: the entry expires after, say, a minute). Repeats of the same missing key are now answered by the cache. Keep the TTL short so a key created later shows up soon, or delete the marker when the key is created. Weak spot: random ids are all different, so each one still misses, and the markers fill the cache with junk.

**Fix 2: a Bloom filter in front.** A Bloom filter is a compact bit array that answers "definitely not" or "maybe" for "is this key in the set?". Load every existing id into it and check it before the cache. "Definitely not" is rejected at once. "Maybe" goes on to the cache and database as usual. Add new ids to the filter as they are created.

**In practice** the two are often combined, together with simple checks: reject ids with an impossible format and rate-limit clients that send floods of misses.

> Cache penetration is a flood of requests for keys that don't exist, so nothing is cached and every request hits the database. I cache "not found" with a short TTL for repeated keys and put a Bloom filter of existing ids in front to reject random ones.
