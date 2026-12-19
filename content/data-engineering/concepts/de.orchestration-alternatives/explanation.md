Airflow is the best-known orchestrator, but not the only one. Interviewers ask "Name another orchestrator" or "Airflow vs Dagster?" to see whether you understand what an orchestrator does, not whether you have memorised products.

**What they all share.** Every orchestrator runs a **DAG** (directed acyclic graph) of work: it starts each step after the steps it depends on, on a schedule, retries failures and keeps a history of runs. The big difference is what the nodes of the graph are.

**Airflow: task-centric.** You describe **tasks**, units of work, and wire their order yourself:

```python
extract >> clean >> aggregate
```

Airflow knows "task `clean` succeeded at 02:14". The tables those tasks write are side effects it does not track.

**Dagster: asset-centric.** You describe the **assets**, the tables or files you want to exist, and the function that builds each one:

```python
@asset
def raw_orders(): return read_api()

@asset
def clean_orders(raw_orders): return dedupe(raw_orders)

@asset
def daily_revenue(clean_orders): return total_by_day(clean_orders)
```

Nobody writes the arrows. `clean_orders(raw_orders)` takes `raw_orders` as input, so the graph has an arrow from `raw_orders` to `clean_orders`. Because the orchestrator tracks each table, it can show **lineage** (which table is built from which), tell you that `daily_revenue` is **stale** because `raw_orders` changed after it was built, and rebuild only what is out of date.

**Prefect: plain Python.** A **flow** is an ordinary Python function with a decorator; the order of steps is simply the order of the calls:

```python
@flow
def daily_revenue():
    cleaned = clean(extract())
    aggregate(cleaned)
```

That makes **dynamic** workflows easy, for example one task per file found at run time.

**Managed and cloud options.** Cloud providers run Airflow for you, so you do not operate the scheduler and workers, and offer their own workflow services that chain cloud functions. For one script with no dependencies, plain **cron** (a clock-based scheduler built into most servers) is enough.

**How to choose.** It is mostly about the team. Airflow for its large set of integrations and because many teams know it. Dagster when the work is mostly building tables and you want lineage and freshness built in. Prefect for Python-heavy, dynamic flows. A managed service when you do not want to run infrastructure.

> All orchestrators run DAGs on a schedule with retries; they differ in the unit. Airflow wires tasks; Dagster declares tables and infers the graph from inputs, so it knows what is stale; Prefect runs plain Python flows. Pick by team skills and needs.
