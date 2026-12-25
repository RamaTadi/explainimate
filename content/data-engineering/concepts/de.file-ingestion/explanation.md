File ingestion is the job of picking up files that other systems drop into a **landing folder** and loading each one **exactly once**, even when files arrive late, twice or corrected.

Why care: "How do you handle a daily file drop that arrives late or twice?" is one of the most common practical data engineering questions. Naive pipelines double revenue or silently skip a day.

**Four habits make it reliable.**

**1. Name files by business date.** `orders_2026-12-15.csv` holds orders **for** 15 December. The date in the name says which day the data belongs to, whenever the file arrives.

**2. Wait for the file; don't assume it.** A job that runs at 06:00 and finds nothing must not load "nothing" and call it success. It checks again, waits until the file is complete (often a small "done" marker file appears after it), and alerts someone if a deadline such as 09:00 passes. A file that lands at 10:30 is still loaded as 15 December.

**3. Keep a ledger.** A ledger is a small table of every file already loaded, with a **fingerprint**: a hash, a short code computed from the file's contents. Same contents always give the same code.

```python
import shutil
from pathlib import Path

loaded = {"orders_2026-12-14.csv"}               # ledger: files already loaded
for f in sorted(Path("landing").glob("orders_*.csv")):
    if f.name in loaded:
        shutil.move(f, "archive/duplicates")     # seen before: never load twice
        continue
    print("load", f.name, "as day", f.stem[-10:])  # date comes from the name
    loaded.add(f.name)
    shutil.move(f, "archive")
# load orders_2026-12-15.csv as day 2026-12-15
```

- **Same name, same fingerprint**: a repeat. Archive it as a duplicate; loading it would double that day's totals.
- **Same name, different fingerprint**: a correction. Don't append. **Replace** that day: delete its rows, then load the new file.

**4. Archive after processing.** Every handled file leaves landing for an archive folder. Landing then only holds work still pending, and the archive is a record of exactly what arrived.

> Name files by business date, wait for them with a deadline and alert, and keep a ledger of loaded files with a content fingerprint. Load each file as the day in its name; archive exact repeats; replace that day's data for a corrected file; archive everything you process.
