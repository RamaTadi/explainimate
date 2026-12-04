A file path such as `data/2026/report.csv` looks like a plain string, but treating it as one causes bugs. Python's **`pathlib`** module gives you a **`Path`** object instead: you build it from parts and ask it questions.

Why care: "`os.path` or `pathlib`, which should you use?" is a common question, and hand-made path strings break on other computers.

**The string way breaks.**

```python
path = "data" + "/" + "2026" + "/" + "report.json"
ext = path[-3:]          # 'son'  (meant to be 'json')
```

Slicing by position only works while every extension has the same length. And gluing with `"/"` hard-codes one **separator**, the character between folder names: Linux and macOS use `/`, Windows uses `\`.

**The pathlib way.**

```python
from pathlib import Path

p = Path("data") / "2026" / "report.csv"
print(p)          # data/2026/report.csv  (data\2026\report.csv on Windows)
p.name            # 'report.csv'   the last part
p.stem            # 'report'       the name without its extension
p.suffix          # '.csv'         the extension
p.parent          # data/2026      the folder it is in
p.exists()        # True or False: checks the disk
```

- The **`/` operator** joins parts with the right separator for the computer it runs on. Here `/` does not divide; `Path` gives it a new meaning.
- `.name`, `.stem`, `.suffix` and `.parent` understand the structure of a path, so `.suffix` works for `.csv` and `.json` alike.
- Only `.exists()` looks at the disk. The others just read the path itself, so they work for files that do not exist yet.
- A `Path` can go straight into `open(p)`.

**And os.path?** The older `os.path` module does the same jobs with **functions on plain strings**: `os.path.join("data", "2026", "report.csv")`, `os.path.basename`, `os.path.splitext`, `os.path.dirname`, `os.path.exists`. It is correct and you will see it in a lot of existing code. For new code, `pathlib` is usually preferred: one object carries both the path and everything you can do with it.

> "I use `pathlib`: build paths with `/` so the separator is right on every system, and use `.name`, `.suffix`, `.parent` and `.exists()` instead of slicing strings. `os.path` does the same with string functions; it is fine in older code."
