**ETL** stands for **extract, transform, load**: the three steps a pipeline uses to move data from where it is created into a place built for analysis, usually a data warehouse.

Why care: "What is ETL? Explain each stage" is one of the first data engineering interview questions, and every later topic builds on these three words.

**The three steps.**

1. **Extract**: copy data out of the source systems, such as the shop database, an API or a CSV export. Nothing is changed yet.
2. **Transform**: clean and reshape it. Typical jobs: turn text into numbers, write values one way, drop or set aside bad rows, remove duplicates, join in other data.
3. **Load**: write the finished rows into the target table.

**The smallest example.** A CSV of orders has a bad amount and three spellings of one country:

```python
rows = list(csv.DictReader(open("orders.csv")))            # extract
clean = [(int(r["id"]), float(r["amount"]), r["country"].upper())
         for r in rows if r["amount"] != "N/A"]            # transform
db.executemany("INSERT INTO orders VALUES (?, ?, ?)", clean)  # load
# warehouse orders: (1, 12.5, 'IN'), (3, 30.0, 'IN')
```

Row 2, whose amount was `"N/A"`, never reaches the warehouse. Text like `"12.50"` arrives as a number, and `in`, `IN` and `In` all become `IN`.

**Where the transform runs.** In ETL the transform happens **in the middle**, on the pipeline's own machine: a Python script, a Spark job or an ETL tool. Only after that is the data loaded. So the warehouse **only ever receives clean data**, and its tables are ready to query the moment they land.

That ordering is the whole point of the name. Its sibling, **ELT**, swaps the last two letters: it loads raw data first and transforms it inside the warehouse. That is the next lesson.

**Judgment for interviews:** don't silently drop bad rows. A good transform sets them aside and counts them, so someone notices when a source starts sending garbage.

> ETL extracts data from source systems, transforms it on a separate processing machine (cleaning types, formats, duplicates, joins), then loads the finished result into the target, usually a warehouse. The target only ever receives clean data.
