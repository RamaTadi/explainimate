**PII** (personally identifiable information) is any value that can point to a real person: a name, an email, a phone number, an address, an ID number. A pipeline that copies customer data into a lake and a warehouse spreads PII to every copy, so it has to protect it and be able to remove it.

Why care: "What is PII and how do you protect it in a pipeline?" is a common fresher question, and privacy mistakes are expensive.

**Step 1: find it.** Label which columns are PII. In `customers(id, name, email, city, amount)`, `name` and `email` are; `city` and `amount` alone are not.

**Step 2: protect it**, as early as possible, before the data lands where many people can read it.

- **Masking** hides part of the value: `Ravi` becomes `R***`, `ravi@mail.com` becomes `r***@mail.com`. Good when nobody needs the real value.
- **Hashing** replaces the value with a fixed-length code. The same input always gives the same code, so analysts can still count unique customers and join on it, but cannot read the email back. Add a secret key, or anyone could hash a list of known emails and compare:

```python
import hmac, hashlib
hmac.new(KEY, b"ravi@mail.com", hashlib.sha256).hexdigest()
# with KEY = b"secret-key": 'c0f5f0ef62...' (same email, same code, every time)
```

- **Don't copy what nobody needs**, and let only a few roles read the raw columns.

**Step 3: delete on request.** Privacy laws such as the **GDPR** (General Data Protection Regulation, the EU privacy law) give people the **right to be erased**. When customer 2 asks, they must be removed from *every* copy: the app database, raw lake files, warehouse tables, derived tables, exports and, on their schedule, backups. A pipeline that reloads from a copy you missed brings them back.

That is only possible if you know where personal data flows. Keep an inventory (a data catalog with lineage, the map of which tables are built from which) and log each deletion as done. One forgotten CSV export breaks the promise.

> PII is data that identifies a person. Find and label it, mask or keyed-hash it early, copy only what is needed and restrict access to the raw values. For deletion requests, use lineage to remove the person from every copy and record that it was done.
