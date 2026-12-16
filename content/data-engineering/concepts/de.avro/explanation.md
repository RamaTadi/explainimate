**Avro** is a binary file format that stores data **row by row**, with the **schema written once in the file header**. Every record after the header is just its values, packed tightly in schema order.

Why care: Avro is the usual format for streaming events and message queues such as Kafka, and "Avro vs Parquet?" is a standard interview question.

**Writing and reading a file:**

```python
from fastavro import writer, reader, parse_schema

schema = parse_schema({"type": "record", "name": "Order", "fields": [
    {"name": "order_id", "type": "int"},
    {"name": "amount", "type": "double"},
    {"name": "country", "type": "string"}]})

with open("orders.avro", "wb") as f:
    writer(f, schema, [{"order_id": 101, "amount": 30.0, "country": "PT"}])

with open("orders.avro", "rb") as f:
    for rec in reader(f):
        print(rec)   # {'order_id': 101, 'amount': 30.0, 'country': 'PT'}
```

**Inside the file.** The header holds the schema as JSON text: field names, types, order. After it, each record is only `101`, `30.0`, `"PT"` in binary, with no names. The reader uses the header's schema to decode them. So the file explains itself, yet each record stays small.

**Why row order suits streams.** Events from an app arrive one at a time. An Avro writer encodes each record as it comes and appends it to the end. Nothing has to wait.

**Parquet works the other way.** It stores columns, so the writer must first collect a whole **row group** in memory, then write each column's chunk, and it writes the footer only when the file is closed. That is awkward for a steady trickle of single events.

**But reads flip the picture.** For `SUM(amount)`, Parquet reads only the amount column. Avro must read and decode every whole record to find each amount.

| | Avro | Parquet |
|---|---|---|
| layout | rows | columns |
| schema | header | footer |
| writes | append each record | buffer a row group |
| best for | streams, messages, raw landing | analytics queries |

A common pattern: land events as Avro, then convert them to Parquet for analysis. In a message queue, each message holds one Avro record plus a small schema ID; the full schema lives in a shared **schema registry**. Avro also copes well when a schema changes over time, which a later lesson covers.

> Avro is a row-oriented binary format with its schema in the file header. Records are appended one at a time, so it suits streaming and messaging; Parquet is columnar, buffers row groups and writes its footer last, so it suits analytics reads.
