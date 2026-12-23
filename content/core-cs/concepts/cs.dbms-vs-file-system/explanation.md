You could store a shop's data in plain files: a `customers.csv` for billing, an `addresses.csv` for shipping. A **DBMS** (database management system) is software that stores the data for you and lets every program read and change it only through the DBMS. Why bother?

Why care: "DBMS vs file system?" and "What are the advantages of a DBMS?" are classic fresher questions. The best answer is one concrete failure, not a list.

**One update, two files.** Customer Asha moves. Both files hold her address, because each program kept its own copy. That repeated copy is called **redundancy**. The update program changes `customers.csv`, then crashes before changing `addresses.csv`. Now billing says "9 Elm Rd" and shipping still says "12 Oak St". The data is **inconsistent**, and nothing noticed.

The file system only stores bytes. It does not know that two files describe the same customer, so every program must handle these problems itself:

- **Concurrent writes.** Two programs read the file, each changes a different line, and each writes the whole file back. The second write silently erases the first.
- **Queries.** "All customers in Pune" needs a new piece of code that reads and parses the file.
- **Access control.** File permissions work per file: whoever can open it sees every row.
- **Crash recovery.** A half-written file stays half-written.

**What a DBMS adds.**

- **One copy.** The address is stored once, in a `customers` table that both programs use, so there is no second copy to forget.
- **Transactions.** A group of changes is applied **all or nothing**. If the program crashes midway, the DBMS undoes the partial change on restart, so data stays consistent.
- **Concurrency control.** The DBMS coordinates simultaneous writers so neither erases the other.
- **A query language** (SQL) answers new questions without new parsing code.
- **Fine-grained permissions**, backups and recovery built in.

**The trade-off.** A DBMS is extra software to run and learn, and it adds some overhead. For a log file, a config file or data only one simple program uses, plain files are fine.

> A file system just stores bytes, so programs must handle duplication, crashes and concurrent writers themselves, and copies drift apart. A DBMS stores each fact once and applies changes as all-or-nothing transactions with concurrency control, plus queries, permissions and recovery.
