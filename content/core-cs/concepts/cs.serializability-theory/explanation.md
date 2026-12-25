When several **transactions** (groups of reads and writes that must act as one unit) run at the same time, the database interleaves their steps. The exact order it runs them in is called a **schedule**. The theory of **serializability** says which schedules are safe.

Why care: "What is a serializable schedule?" and "Conflict vs view serializability?" are asked in DBMS rounds, and the answer explains what the SERIALIZABLE isolation level promises.

**Notation.** `R1(A)` means transaction T1 reads item A; `W2(A)` means T2 writes A.

**Serial and serializable.** A **serial** schedule runs T1 completely, then T2. If each transaction is correct on its own, a serial schedule is correct, but nothing runs in parallel. A schedule is **serializable** if it has the **same effect as some serial order**, even though its steps are interleaved.

**Conflicts.** Two operations **conflict** if they come from **different transactions**, touch the **same item**, and **at least one is a write**. So `R1(A), W2(A)` conflict, but two reads never do. Swapping two neighbouring operations that do not conflict cannot change the result. If such swaps can turn a schedule into a serial one, it is **conflict-serializable**.

**The test: a precedence graph.** Draw one node per transaction. For every conflicting pair where Ti's operation comes first, draw an edge **Ti → Tj** ("Ti must come before Tj"). **No cycle** means conflict-serializable, and following the arrows gives the equivalent serial order. **A cycle** means no serial order fits.

Example, the **lost update**:

```
R1(A)  R2(A)  W1(A)  W2(A)
```

`R1(A)` before `W2(A)` gives T1 → T2. `R2(A)` before `W1(A)` gives T2 → T1. A cycle, so not serializable: both read the same A, and T2's write silently erases T1's.

**View serializability** is a looser test: each read must see the value written by the same transaction as in some serial order, and the same transaction must do the final write of each item. Every conflict-serializable schedule passes it, plus a few extra ones with **blind writes** (writes with no read first). It is very expensive to check (NP-complete), so real databases enforce conflict serializability, for example with **two-phase locking** or by detecting dangerous cycles at commit.

> A schedule is serializable if it has the same effect as some serial order. Operations conflict when different transactions touch the same item and at least one writes; draw Ti → Tj for each conflict, and the schedule is conflict-serializable exactly when this precedence graph has no cycle.
