A surrogate key needs a fresh value for every new row. There are two common ways to make one: a **counter** that hands out 1, 2, 3, called **auto-increment**, or a long random identifier called a **UUID**.

Why care: "auto-increment or UUID for a primary key?" is a favourite design question, and "why are there gaps in my ids?" comes up in every real project.

**Auto-increment and sequences.** In PostgreSQL you write:

```sql
CREATE TABLE customers (
  id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO customers (name) VALUES ('Asha'), ('Ben'), ('Chen');
-- ids 1, 2, 3
```

Behind the id sits a **sequence**: a counter stored in the database. Each insert asks it for the next number, and it never goes back. If an insert fails after taking number 4, the next row gets 5. **Gaps are normal**; never rely on ids being continuous. Other databases spell this `SERIAL` or `AUTO_INCREMENT`.

**UUIDs.** A UUID (universally unique identifier) is a 128-bit value written like `6dce0490-d641-444a-be07-1830f46a82c0`. It is random enough that two never collide in practice.

```sql
id UUID DEFAULT gen_random_uuid() PRIMARY KEY
```

**Why the choice matters.** The database keeps primary key values in a sorted structure, an **index**, so it can find rows fast. Counter ids always grow, so each new key goes at the **end**. Random UUIDs land **anywhere** in the middle, so the index keeps rearranging, and inserts get slower on big tables.

**Trade-offs**

| | auto-increment | UUID |
|---|---|---|
| who makes it | one database's counter | anyone, anywhere |
| size | small, readable | large, unreadable |
| guessable | yes, after 5 comes 6 | no |
| new keys land | at the end of the index | scattered |

UUIDs win when ids are created in many places, such as an app on a phone that works offline or several databases that later merge, or when ids appear in URLs and must not be guessed. Time-ordered UUID variants keep most of the benefits while landing near the end of the index.

> "Auto-increment ids come from a sequence: small, ordered, fast to insert, but guessable and gappy. UUIDs can be generated anywhere and are not guessable, but they are bigger and random ones scatter inserts across the index."
