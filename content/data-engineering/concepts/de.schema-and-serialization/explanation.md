A program holds data as **objects** in memory: a dict, a row, a class instance. A file or a network can only carry a flat sequence of **bytes**. Moving data between the two is the job of serialization.

- **Serialization**: turning an in-memory object into bytes, so it can be saved or sent.
- **Deserialization**: turning those bytes back into an object on the other side.

Why care: every pipeline step that writes a file or sends a message serializes, and every reader deserializes. Interviews ask both "what is serialization?" and "why does a schema matter?".

**The smallest example**, using JSON text:

```python
import json

order = {"order_id": 101, "amount": 30.0, "country": "PT"}
data = json.dumps(order).encode()   # serialize: object -> bytes
print(data)    # b'{"order_id": 101, "amount": 30.0, "country": "PT"}'

back = json.loads(data)             # deserialize: bytes -> object
print(back["amount"])               # 30.0
```

**Text carries the names; binary does not.** The JSON bytes spell out every field name, so they explain themselves, but they are long: 50 bytes here. A compact binary format writes only the values, one after another: `101`, `30.0`, `"PT"`. The same order then takes 13 bytes. But those bytes alone do not say which value is the id, or whether `30.0` is a price or a weight.

**The schema is the key.** A **schema** is a description of the data's shape: each field's name, its type, and its order.

```text
order_id: int, amount: float, country: string
```

The writer encodes values in the schema's order; the reader walks the bytes with the same schema and rebuilds the object. If the reader uses a different schema, values land in the wrong fields or decoding fails. So the schema is a **contract** between writer and reader.

**Why schemas matter beyond decoding.**
- The writer can reject bad data: an `amount` of `"abc"` fails before it is stored.
- Readers know the types without guessing, unlike CSV.
- Values can be packed tightly, so files are smaller and faster to read.

The next lessons show formats that build on this: Avro stores the schema in the file header; Parquet stores it in the file footer.

> Serialization turns in-memory objects into bytes for storage or transport; deserialization rebuilds them. A schema names each field's name, type and order. Binary formats store only values, so writer and reader must share the schema: it is their contract, and it lets bad data be rejected early.
