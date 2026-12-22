A **key-value store** is a database that works like a giant dictionary. Every item is a **key** (a unique name, like `cart:42`) and a **value** (whatever you stored under it). It is the simplest kind of NoSQL database.

Why care: "What is a key-value store and when is it a fit?" is a common fresher question, and key-value stores sit behind sessions, caches and carts in almost every large system.

**Three operations.**

```python
store = {}                            # key -> value

store["sess:ab"] = {"user_id": 7}     # put
store["cart:42"] = ["book", "pen"]
print(store["cart:42"])               # get: ['book', 'pen']
del store["sess:ab"]                  # delete
```

A real key-value store does the same over the network, for many servers at once, and can keep the data on disk.

**Why lookups are fast.** The store **hashes** the key: it turns `cart:42` into a number that points straight to where the value lives. So a get takes one step, whether there are a thousand keys or a billion. The same hash can also pick **which machine** holds the key, so the data spreads across many machines without any extra planning.

**What it cannot do.** You can only ask by key. The store usually treats the value as an opaque blob and does not look inside it. "Which users live in Pune?" has no answer except reading every value. There are no joins and no ad-hoc queries.

The workaround is to design keys for each question in advance. For example, keep a second key `city:Pune` listing the user ids, and update it yourself whenever a user moves. If you need many such questions, you want a different database.

**Good fits:** anything always fetched by a known id.

- Sessions: `sess:<id>` holds who is logged in.
- Shopping carts, user preferences, feature flags.
- Caches and counters, such as requests per user for rate limiting.

**Poor fits:** data with many relationships, or questions you cannot predict.

> A key-value store maps unique keys to values with put, get and delete. Hashing the key gives one-step lookups and makes spreading data over many machines easy. It cannot query by value, so it fits sessions, carts, caches and counters, not data you need to search or join.
