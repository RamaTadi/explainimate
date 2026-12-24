**Problem.** Each input row should look like `name,age,email`. Split the input into valid records and rejected rows, and give a reason for every rejection. Keeping bad rows aside like this is called **quarantine**.

| row | expected |
|---|---|
| `Ana,31,ana@x.io` | valid |
| `Ben,abc,ben@x.io` | age not a number |
| `Cara,28` | not 3 fields |
| `Dev,45,dev.x.io` | email has no @ |
| `Eli,52,eli@x.io` | valid |

```python
def find_problem(row):
    parts = row.split(",")
    if len(parts) != 3:
        return "not 3 fields"
    name, age, email = parts
    if not age.isdigit():
        return "age not a number"
    if "@" not in email:
        return "email has no @"
    return None

def split_rows(rows):
    valid, rejected = [], []
    for row in rows:
        reason = find_problem(row)
        if reason:
            rejected.append((row, reason))
        else:
            name, age, email = row.split(",")
            valid.append((name, int(age), email))
    return valid, rejected
```

**The idea.** One function answers one question: what is wrong with this row? It runs the checks in order and returns the first problem, or `None` if there is none. The loop then only sorts rows into two lists.

The rejected list keeps the **original text** next to the reason, so someone can repair the row and load it again. Valid plus rejected must equal the number of input rows (here 2 + 3 = 5): a quick check that nothing was lost.

**Trap: unpacking before counting.** `name, age, email = parts` needs exactly three parts. For `Cara,28` it raises an error, and one bad row stops the whole job. So count the fields first.

**Good to mention.** `split(",")` breaks on values that contain a comma, such as `"Lee, Ana"`. Python's `csv.reader` handles those. And `"@" in email` is only a basic check.

**Listed in public interview-prep sources:** data engineer roles. Sources: [dev.to](https://dev.to/datadriven/top-12-python-interview-problems-for-data-engineers-with-answers-54mh), [dev.to](https://dev.to/datadriven/the-6-python-data-engineering-interview-questions-you-will-actually-be-asked-in-2026-504j).

> "I keep the checks in one function that returns a reason or None, and route each row to a valid or a rejected list. One bad row never stops the batch, and valid plus rejected must equal the input count."
