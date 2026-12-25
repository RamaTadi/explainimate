There is no best database, only the best fit for a **workload**: what the app writes, how often, and which questions it asks most.

**Why care:** "which database would you use?" comes up in almost every design interview. A strong answer names the workload property that drives the choice, instead of a favourite product.

**Ask these questions in order; the first "yes" points to a store.**

```text
must several changes succeed together?   -> relational (SQL)
totals over millions of rows?            -> analytics warehouse
every read by one key, value read whole? -> key-value
whole records whose shape varies?        -> document
huge writes, read by key and time?       -> wide-column
queries hop through relationships?       -> graph
none of these                            -> relational (default)
```

An **analytics warehouse** is a database built for big scans. It stores each column together, so a total reads only the columns it needs.

**Three worked workloads.**

- **A bank ledger.** Moving money changes two balances that must both succeed or both fail. That needs transactions: **relational**.
- **A chat app's messages.** They arrive at a huge rate and are read as "the latest messages of this chat": key plus a time range. That is the shape of a **wide-column** store.
- **A revenue dashboard.** "Revenue per month over three years" scans and adds up millions of rows: an **analytics warehouse**.

**Real systems use several stores.** The chat app might keep accounts and billing in a relational database, messages in a wide-column store and login sessions in a key-value store. Each part of the app picks for its own workload.

**The default is relational.** It handles transactions, joins, and new questions nobody planned for. Move a part of the system away from it only when a requirement forces you: a write rate one server cannot take, a query shape it serves badly, or relationships many hops deep. In an interview, say that requirement out loud: "messages arrive at a huge rate and are read by chat and time, so a wide-column store."

> I pick a datastore from the workload: whether changes must succeed together, the query shape, the write volume and the relationships. I default to relational, use several stores when parts of the app differ, and justify every move away.
