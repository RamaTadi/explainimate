**Problem.** A text file has one record per line, with the fields separated by `|`. Write the same records to a **CSV** file (comma-separated values), the plain table format that spreadsheets open.

| orders.txt | orders.csv |
|---|---|
| `name\|qty\|item` | `name,qty,item` |
| `Ana\|2\|tea, milk` | `Ana,2,"tea, milk"` |
| `Raj\|1\|bread` | `Raj,1,bread` |

```python
import csv

with open("orders.txt") as src, \
     open("orders.csv", "w", newline="") as dst:
    writer = csv.writer(dst)
    for line in src:
        fields = line.rstrip("\n").split("|")
        writer.writerow(fields)
```

**The idea.** Go through the input line by line. `rstrip("\n")` removes the line break at the end, and `split("|")` cuts the line into a list of fields. `writer.writerow` writes that list as one CSV row.

The backslash at the end of the first `with` line only says that the statement goes on in the next line. `with` closes both files at the end, even if an error happens. `newline=""` lets the csv module write the line breaks itself; without it, you can get an empty line after each row on Windows.

**Trap: joining with commas yourself.** `",".join(fields)` works until a field contains a comma. `Ana,2,tea, milk` has **four** columns, and the row no longer fits the header. `csv.writer` puts quotes around such a field, so a program that reads the file knows that the comma is part of the text.

**Cost.** Only one line is in memory at a time, so this also works for very large files.

**Alternative.** `csv.reader(src, delimiter="|")` can do the splitting too. Prefer it if the input itself uses quotes around fields.

**Listed in public interview-prep sources:** TCS; data engineer, data analyst roles. Sources: [ambitionbox.com](https://www.ambitionbox.com/interviews/tcs-interview-questions/python-developer).

> "I read the file line by line, split each line on its separator, and let csv.writer write the row, because it adds quotes when a field contains a comma."
