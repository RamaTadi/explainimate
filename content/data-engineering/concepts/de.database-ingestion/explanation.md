Most company data lives in the application's own database. Ingesting it means copying tables out without hurting the app that uses them.

Why care: "How do you pull data from a production database without slowing it?" is a standard question, and the naive answer causes real outages.

**The problem.** The **primary** database is the one the app reads and writes. A pipeline's extract often scans whole tables and joins them:

```sql
SELECT o.*, c.city
FROM orders o JOIN customers c ON c.id = o.customer_id;   -- millions of rows
```

On the primary, this query competes with users for CPU, disk and memory. The app's response time jumps while it runs.

**Three safer places to read from.**

- **Read replica**: a read-only copy that the database keeps in sync with the primary, usually a few seconds behind. The pipeline reads the replica, and users never feel it.
- **Snapshot or export**: a copy of the tables as they were at one moment, written to files. The pipeline loads the files, with no load on the live database at all.
- **Change data capture**: reading the database's own log of changes. It is covered in its own lesson.

**Keep reads small anyway.** Select only the columns you need. Read only rows changed since the last run. Read in chunks by key range, such as ids 1 to 100,000 and so on, and prefer quiet hours.

**Read related tables from the same moment.** Suppose `orders` is copied at 09:30 but `customers` was copied at 09:00. A customer who signed up at 09:10 and ordered at 09:20 is in `orders`, but not in `customers`. An `INNER JOIN` keeps only rows that match on both sides, so that order silently disappears from the report. Copy related tables from one snapshot, or inside one transaction that sees a single snapshot, so they all show the same moment.

> I never run heavy extracts on the primary. I read from a read replica or a snapshot export, select only needed columns and changed rows in chunks, and copy related tables from the same point in time so joins still match.
