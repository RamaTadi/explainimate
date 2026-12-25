Schemas change. A source team adds a `coupon` field, drops an old one, or renames `amount`. **Schema evolution** means changing a schema over time while old data, old readers and new readers all keep working.

Why care: "What happens when a source adds a column?" is a classic question, and a careless schema change is one of the most common ways pipelines break.

**How Avro handles a change.** Every Avro record was written with some schema: the **writer schema**. A reader brings its own **reader schema**. Avro decodes the record with the writer schema, then matches fields **by name**:

- a field both schemas have is copied;
- a field only the writer has is **ignored**;
- a field only the reader has gets its **default** value, and reading fails if there is no default.

**Adding `coupon` with a default:**

```python
v2_field = {"name": "coupon", "type": ["null", "string"], "default": None}

# new reader (v2) reading an old v1 record:
# {'order_id': 101, 'amount': 30.0, 'coupon': None}
# old reader (v1) reading a new v2 record:
# {'order_id': 102, 'amount': 12.5}          coupon is ignored
```

Both directions work. Two words describe them:

- **Backward compatible**: new readers can read old data.
- **Forward compatible**: old readers can read new data.

Both together is called **full** compatibility.

**Changes that break readers.**

- **Adding a field without a default.** A new reader meets an old record with no `coupon` and nothing to fill in, so it fails with "no default value for field coupon".
- **Renaming a field.** Matching is by name, so `amount` → `total` looks like one field removed and another added. Old records have no `total`.
- **Changing a type** in an incompatible way, such as text to integer.

| change | safe? |
|---|---|
| add a field with a default | yes |
| remove a field that has a default | yes |
| add a field without a default | no |
| rename a field | no |
| change a type (e.g. string → int) | no |

**Rules of thumb.** Add new fields as optional with a default. Never rename or reuse a field name; add a new field instead. Check every new schema against the old one before deploying; a **schema registry** can do that check automatically.

> Schema evolution is changing a schema without breaking old data or readers. Avro matches fields by name, ignores unknown ones and fills missing ones from defaults, so adding or removing fields with defaults is backward and forward compatible; renames, type changes and fields without defaults break readers.
