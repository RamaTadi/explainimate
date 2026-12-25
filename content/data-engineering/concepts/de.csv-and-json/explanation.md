CSV and JSON are the two plain-text formats almost every pipeline meets first. **CSV** (comma-separated values) writes each record as one line of values split by commas. **JSON** (JavaScript Object Notation) writes each value next to its name, called a **key**.

Why care: files from partners, exports and APIs arrive in these formats, and "CSV vs JSON?" is a classic first interview question.

**The same order, twice.**

```text
order_id,customer,amount,country
101,Ana,30.00,PT
```

```json
{"order_id": 101, "customer": "Ana", "amount": 30.00, "country": "PT"}
```

The CSV header line names the columns once. After that, a value means "amount" only because it is the **third** value on its line. JSON labels every value, so each record describes itself.

**Add a field and watch which one breaks.** The source team adds a `coupon` field right after `customer`:

```python
line = "101,Ana,SPRING10,30.00,PT"
fields = line.split(",")
print(fields[2])          # SPRING10  (the reader expected the amount)

rec = {"order_id": 101, "customer": "Ana", "coupon": "SPRING10",
       "amount": 30.00, "country": "PT"}
print(rec["amount"])      # 30.0
```

The CSV reader that takes position 2 now loads the coupon as the amount, and nothing raises an error. The JSON reader looks the value up by name, still finds it, and ignores the new key.

**Other CSV traps.** A comma inside a value, such as `Lisbon, PT`, splits it in two unless the value is wrapped in quotes. CSV has **no types**: every value is text, so `007` and `7` look different and the reader must guess what is a number or a date. JSON has numbers, strings, true/false and null, and it allows nesting: lists and objects inside an object.

**JSON's price.** It repeats every key in every record, so the same rows take more space. Large JSON datasets are usually stored as JSON Lines: one object per line.

**Why both are weak for big data.** They are text: large on disk and slow to parse. Nothing enforces a schema. And to total one column, you must read every character of every line. Pipelines accept them at the edges, then convert to typed, binary, column-based formats such as Parquet.

> CSV is compact but positional and untyped, so a moved column breaks readers silently. JSON is self-describing, typed and nestable, but repeats keys. Both are text you must fully scan, so for analytics we convert them to a columnar format.
