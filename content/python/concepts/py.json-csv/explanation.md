**JSON** and **CSV** are two plain-text formats for storing data in files. Python's `json` and `csv` modules turn that text into ordinary Python values, and back again.

Why care: almost every program reads a config file, an API (application programming interface) response or a spreadsheet export. "How do you read a JSON file into a dict?" is a common first question.

**JSON** (JavaScript Object Notation) looks almost like Python dicts and lists:

```python
import json

text = '{"name": "Ada", "langs": ["py", "sql"], "admin": true}'
data = json.loads(text)        # text -> Python objects
print(data["langs"][0])        # py
print(data["admin"])           # True
print(json.dumps(data))        # Python objects -> text again
```

Parsing (reading text into structured values) maps each JSON piece to a Python type: an object `{...}` becomes a **dict**, an array `[...]` becomes a **list**, strings stay `str`, numbers become `int` or `float`, and `true`, `false`, `null` become `True`, `False`, `None`. Nesting is kept, so you index into the result like any dict.

**load vs loads.** The `s` means *string*. `json.loads(text)` parses a string you already have; `json.load(f)` reads straight from an open file. Writing mirrors it: `json.dumps(obj)` returns a string, `json.dump(obj, f)` writes to a file.

```python
with open("user.json") as f:
    data = json.load(f)
```

**CSV** (comma-separated values) is a flat table: one row per line, columns split by commas, usually with a header line first.

```python
import csv

with open("people.csv", newline="") as f:
    for row in csv.DictReader(f):
        print(row)
# {'name': 'Ada', 'age': '36'}
# {'name': 'Bo', 'age': '25'}
```

`csv.reader` gives each line as a **list of strings**; `csv.DictReader` uses the header row as keys and gives a dict per line. Notice `'36'` is a string: CSV has no types, so convert with `int(row["age"])` before doing maths. `csv.writer(f).writerow([...])` writes a row back.

**Which one?** JSON for nested data (a user with a list of skills); CSV for flat rows and columns that a spreadsheet will open.

> "`json.load`/`json.loads` turn JSON text from a file or a string into nested dicts and lists; `dump`/`dumps` go back. The `csv` module reads each row as a list of strings, or a dict with `DictReader`; values are always strings, so convert them."
