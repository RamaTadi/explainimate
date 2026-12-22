A **document database** stores each record as a **document**: a JSON-like object that can hold fields, nested objects and lists. Documents live in **collections**, which play the role of tables.

Why care: "What is a document database?" and "Embed or reference?" are common questions, and the second one is the real design skill.

```js
{ "_id": 7, "name": "Asha", "city": "Pune",
  "addresses": [ { "label": "home", "pin": "411001" } ] }
```

**How it differs from a key-value store.** A key-value store never looks inside a value. A document database does: you can ask for every user whose `city` is Pune, add an **index** on that field so the query is fast, and update one field without rewriting the whole thing. Documents in one collection may also have different fields.

**The design choice: embed or reference.**

**Embed** means putting related data *inside* the parent document, like the addresses above. One read returns everything, with no join, and changing that one document is all-or-nothing. It fits data that belongs to one parent, is read together with it, and **stays small**.

**Reference** means storing related items as their own documents, each holding the parent's id:

```js
// orders collection
{ "_id": 101, "user_id": 7, "total": 30 }
{ "_id": 103, "user_id": 7, "total": 8 }
```

Reading a user with their orders now takes **two queries**: the app does the join itself. You pay that when:

- **The children grow without limit.** Years of orders would make the user document huge, and stores cap how big one document can be.
- **The data is shared.** A product appears in many orders. If you embed copies, a name change means updating every copy.
- **The children are used on their own**, for example "all orders today".

**Rule of thumb:** embed what you read together and is bounded; reference what is unbounded, shared or used independently.

> A document database stores JSON-like documents with nested data and can query and index fields inside them. I embed data that is read together and stays small, for one-read access, and reference data that grows without limit or is shared, at the cost of a second query.
