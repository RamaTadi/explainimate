A **staging area**, also called a **landing zone**, is a holding place where extracted data lands **before** it touches the target. It is usually a folder in object storage or a set of plain staging tables. The data is checked there, and only data that passes moves on.

Why care: "What is a staging area and why use one?" is a common fresher question, and it is the first answer to "a partner's file arrived broken: what happened to your tables?"

**Without staging.** A partner drops `orders_12-15.csv` every night and the pipeline loads it straight into the warehouse's `orders` table. One night the file is missing the `amount` column. Half the rows load with empty amounts, every revenue report is wrong, and someone must clean the table by hand.

**With staging, three moves.**

1. **Land.** The file is copied, unchanged, into the staging folder. Nothing in the warehouse has changed yet.
2. **Check.** Simple tests run on the staged file:

```python
rows = list(csv.DictReader(open("staging/orders_12-15.csv")))
passed = (len(rows) > 0                                    # not empty
          and list(rows[0]) == ["id", "amount", "country"]  # columns
          and all(r["amount"].replace(".", "", 1).isdigit() for r in rows))
# orders_12-15.csv -> True; a file missing "amount" -> False
```

3. **Load or quarantine.** If every check passes, the data is loaded into `orders` and the file is archived. If any check fails, the file is moved to a **quarantine** folder, an alert goes out, and `orders` stays exactly as it was.

**Why this helps.**

- **The target is never half-updated.** Bad data is stopped at the door.
- **Extraction and loading are separated.** The file was fetched once and kept. If the load fails or has a bug, you re-run it from staging without asking the partner again.
- **You keep a record** of exactly what arrived and when, which helps with debugging and audits.

**File drops** are the common case: partners or other teams push files into a shared folder on their own schedule. The landing folder is the one place you watch, so late, missing or repeated files can be spotted there. The next lesson covers handling them.

> A staging area is where extracted data lands before reaching the target. The pipeline checks it there and loads only what passes; bad files go to quarantine. The target is never half-updated, and loads can be re-run without asking the source again.
