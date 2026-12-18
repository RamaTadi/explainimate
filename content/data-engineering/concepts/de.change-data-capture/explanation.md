**Change data capture (CDC)** means capturing every change made to a source database, each insert, update and delete, as a small event, and sending those events in order to keep a copy up to date.

Why care: "What is CDC and why use it?" and "CDC vs full reload?" are standard ingestion questions. CDC is how big companies keep warehouses and lakes minutes behind production databases.

**The problem it solves.** The `customers` table has a million rows (illustrative). In an hour, three of them change. A **full reload** copies all million rows again to pick up those three. That is slow, costly for the production database, and the copy is only as fresh as the last reload.

**What CDC sends instead.** Just the changes, in the order they were committed:

```text
1. insert  id 4  Dana  Austin
2. update  id 2  city: London -> Paris
3. delete  id 3
```

The target applies them one by one: add Dana, change Ben's city, remove Chen. Three events instead of a million rows.

**Why the order matters.** If id 2 is updated to Paris and then to Rome, the copy must end with Rome. Applying the same events in a different order gives a different, wrong table. CDC therefore delivers changes as an **ordered log**, a list where each change has its position.

**What you gain.**
- **Less work**: only changed rows move, so the source and the network do far less.
- **Freshness**: changes can arrive seconds or minutes after they happen.
- **Every change, deletes included**: the copy can keep each step of a row's history, not just the latest state.

**What it costs.** More moving parts to run and monitor. And CDC only delivers *changes*, so it starts from one full **snapshot**, a complete copy of the table at a known point in the log, and then applies every change after that point.

How the changes are captured (timestamps, triggers or reading the database's own log) is the next lesson.

> CDC captures each insert, update and delete in the source as an ordered event and applies them to the target. Compared with a full reload it moves only changes, keeps the copy fresher, sees deletes and loads the source less. It starts from one snapshot, then applies changes in order.
