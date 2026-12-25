A **database** is an organized collection of data that programs and people can save, find and change reliably. The software that looks after it is the **DBMS**, short for *database management system*. PostgreSQL, MySQL and SQLite are DBMSs. In everyday speech "the database" often means both.

Why care: almost every app stores its data in one, and "what is a database, and how is it different from a DBMS?" is a classic first interview question.

**Why not just a spreadsheet?** A spreadsheet file is fine for one person and a few hundred rows. It breaks down when the data matters:

- **Many people at once.** Two people open the same file, each makes a change, each saves. The second save replaces the whole file, and the first person's change is silently lost.
- **No rules.** Nothing stops someone typing `abc` into a column meant for numbers, or leaving a customer's name blank.
- **Questions get slow and manual.** "Which customers live in Pune and ordered this month?" means filtering by hand, and gets slower as the file grows to millions of rows.
- **Crashes.** If the computer dies halfway through a save, the file can be left half-written.

**How a database fixes this.** Nobody edits the stored data directly. Every request goes to the DBMS, which sits between the users and the data:

- It applies each change to the **one shared copy**, row by row, and makes simultaneous changes to the same row wait their turn, so nothing is overwritten. Holding a row like this while one change finishes is called a **lock**.
- It **checks every change against rules** you define, such as "this column holds whole numbers" or "a name is required", and rejects changes that break them.
- It **answers questions** written in a query language, SQL, and can find matching rows quickly even in huge tables.
- It saves each change completely or not at all, so a crash never leaves data half-written.

The data itself is stored in **tables**: grids of rows and columns, covered in the next lesson.

> "A database is an organized, shared store of data; the DBMS is the software that manages it. Unlike a spreadsheet file, it serves many users at once without lost updates, enforces rules on the data, answers queries fast and survives crashes."
