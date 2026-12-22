**NoSQL** ("not only SQL") is not one kind of database. It is four families, and each is built to answer one **shape of question** quickly.

**Why care:** "which database would you use here?" is a standard interview question. A good answer names the family whose shape matches the question the app asks most often.

**The four families, with the question each answers best:**

```text
family        answers best              typical use
key-value     get / put by key          sessions, shopping carts
document      a whole record by id      user profiles, catalogues
wide-column   key + range, huge writes  chat messages, events
graph         follow relationships      friends, fraud rings
```

**Key-value.** A giant dictionary. You `put` a value under a key and `get` it back by that key. The store does not look inside the value, so you cannot ask "which carts contain shoes?". In return, lookups by key are as fast as it gets.

**Document.** Each record is one self-contained **document**, usually JSON: a text format of nested fields and lists. A user document can hold the address and recent orders inside it, so one read returns the whole record. You can also search by a field inside, such as `city = "Pune"`.

**Wide-column.** Rows are found by a **row key**, and each row holds many columns kept sorted. Rows are spread over many machines by that key. It absorbs huge write volumes and answers "row key plus a range", like the latest 50 messages of one chat.

**Graph.** Things are **nodes** and relationships are **links** between them. Questions that hop along links, like friends of friends, just follow the links instead of joining tables again and again.

**How to choose.** Ask what the most frequent query looks like:

- always by one key, value read whole → key-value
- whole records whose shape varies → document
- enormous write streams read by key and time → wide-column
- many hops through relationships → graph

If you need joins across many kinds of records, or a transaction that changes several rows together (like moving money), a relational database is still the safe default.

> NoSQL is four families, each fast for one query shape: key-value for lookups by key, document for whole records, wide-column for huge writes read by key and range, and graph for relationships. Pick by the dominant query.
