The same table can be stored as CSV, JSON, Avro or Parquet. None is best everywhere. Choose by asking two questions: how does the data **arrive**, and how will it be **queried**?

Why care: "Compare CSV, JSON, Parquet and Avro" and "which for streaming, which for analytics?" are standard interview questions.

**One example table, four files.** 500,000 orders with 4 columns, written with pandas, pyarrow and fastavro (sizes are for this data only):

| | CSV | JSON Lines | Avro (compressed) | Parquet (compressed) |
|---|---|---|---|---|
| size | 10.5 MB | 33.0 MB | 3.4 MB | 3.5 MB |
| layout | rows, text | rows, text | rows, binary | columns, binary |
| schema | none | keys, loose types | in header | in footer |
| read one column | parse all text | parse all text | decode every record | read one column |
| append one record | yes | yes | yes | no: buffers a row group |

**What drives the differences.**
- **Text vs binary.** CSV and JSON store numbers as characters, and JSON repeats every key, so both are big and slow to parse.
- **Rows vs columns.** Row formats (CSV, JSON, Avro) can append one record at a time but must read whole records. Parquet reads only the columns a query needs, but must collect a row group before writing.
- **Schema.** CSV has none; JSON labels values but enforces nothing. Avro and Parquet carry a schema, and Avro has clear rules for changing it.

**Choosing.**
- **CSV**: small exports, partner file drops, anything a person opens in a spreadsheet.
- **JSON**: API payloads and nested, semi-structured records.
- **Avro**: streams, message queues and raw event landing, where records arrive one at a time and the schema evolves.
- **Parquet**: analytics tables in a lake or warehouse, where queries scan a few columns of many rows.

Real pipelines mix them: events land as Avro, are stored as Parquet for analysts, and a CSV export goes to a partner.

> Pick by access pattern. CSV and JSON are human-readable text for exchanges and APIs, but big and untyped. Avro is compact row storage with an embedded, evolvable schema, ideal for streaming writes. Parquet is compressed columnar storage with statistics, ideal for analytic reads.
