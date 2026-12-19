An orchestrator needs to know which tasks exist and which must wait for which. You give it that as a **DAG**, a **directed acyclic graph**: tasks are the boxes, and arrows say what must finish first.

Why care: "What is a DAG, and why must it be acyclic?" is a classic fresher question, and every Airflow pipeline is written as one.

**The words.**
- A **graph** is a set of nodes joined by edges. Here each node is a **task**, one unit of work such as "extract orders".
- **Directed**: each edge is an arrow with a direction. `A >> B` means "B runs only after A succeeds". A is **upstream** of B; B is **downstream** of A.
- **Acyclic**: following the arrows, you can never come back to where you started. No loops.

**A small example.** Build a daily sales table:

```python
[extract_orders, extract_customers] >> join
join >> aggregate >> [load_warehouse, send_report]
```

**How the run order falls out of the arrows.** The orchestrator repeatedly starts every task whose upstream tasks have all succeeded:

1. `extract_orders` and `extract_customers` have nothing upstream, so both start **at the same time**.
2. When both finish, `join` can start; then `aggregate`.
3. `load_warehouse` and `send_report` both depend only on `aggregate`, so they run in parallel.

You never wrote "run these in parallel"; it follows from the missing arrows between them. Any order where every task comes after everything it depends on is called a **topological order**.

**Why acyclic.** Suppose someone adds `load_warehouse >> extract_orders`. Now `extract_orders` waits for `load_warehouse`, which waits for `aggregate`, which waits for `join`, which waits for `extract_orders`. Every task in the loop waits for another, so none can ever start. There is no valid order. Airflow checks for this when it reads the file and refuses to load a DAG with a cycle.

If you need something to repeat, such as every day, you don't loop inside the graph: the orchestrator starts a new **run** of the whole DAG on a schedule.

> A DAG is a directed acyclic graph: tasks are nodes and arrows mean "runs after this succeeds". The orchestrator starts each task once its upstream tasks are done, so independent tasks run in parallel. It must be acyclic, because a loop means every task waits for another and nothing can start.
