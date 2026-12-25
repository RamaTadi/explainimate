Every HTTP request starts with a **method**, a verb that says what to do to a **resource**: a thing the server manages, named by a path such as `/notes/3`.

Why care: "GET vs POST?", "PUT vs PATCH?" and "what is idempotent?" are among the most asked web questions, and the answer decides whether a retry is safe.

**The five you need**

| method | what it does | example |
|---|---|---|
| `GET` | read | `GET /notes/1` |
| `POST` | create a new item in a collection | `POST /notes` with `{"text": "buy milk"}` |
| `PUT` | replace the whole item at a known path | `PUT /notes/3` with the full note |
| `PATCH` | change part of an item | `PATCH /notes/3` with `{"done": true}` |
| `DELETE` | remove | `DELETE /notes/4` |

**Safe and idempotent**

A method is **safe** when it changes nothing on the server. `GET` is the everyday safe method.

A method is **idempotent** when doing it twice leaves the server in the same state as doing it once.

- `GET` twice: nothing changed either time. Idempotent.
- `PUT /notes/3` with the same body twice: note 3 holds that body. Idempotent.
- `DELETE /notes/4` twice: the first returns `204`, the second `404 Not Found`, yet the note is gone in both cases. Idempotent, because it is about the **state**, not the reply.
- `POST /notes` twice: two new notes. **Not** idempotent.
- `PATCH` depends on the change: "set done to true" is idempotent, "add 1 to count" is not.

**Why it matters: retries**

A request times out. Did the server run it or not? The client cannot know. Retrying a `GET`, `PUT` or `DELETE` is harmless. Retrying a `POST` may create a duplicate note, order or payment. APIs that must retry `POST` send an **idempotency key**, a unique id per intended action, so the server can spot the repeat and skip it.

GET vs POST in one line: GET reads and puts its inputs in the URL; POST sends data in the body and changes things.

> GET reads, POST creates, PUT replaces, PATCH partly updates, DELETE removes. GET, PUT and DELETE are idempotent: repeating them leaves the same server state. POST is not, so a retried POST can create duplicates unless it carries an idempotency key.
