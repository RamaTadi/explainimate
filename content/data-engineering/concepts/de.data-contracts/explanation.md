A **data contract** is a written agreement between the team that **produces** a dataset and the teams that **consume** it: which columns exist, their types, which are required, and who owns it. An automated check enforces it, so a producer cannot break its consumers by surprise.

Why care: "What is a data contract?" is a common mid-level question, and the most common pipeline outage is an upstream change nobody announced.

**The problem.** The orders service team renames `amount` to `total` and deploys. Their app works. That night your pipeline fails with "column amount not found", or worse, fills revenue with nulls. You find out from a broken dashboard.

**The contract.** A small file kept next to the producer's code:

```yaml
dataset: orders
owner: orders-team
columns:
  order_id: {type: integer, required: true, unique: true}
  amount:   {type: decimal, required: true}
  currency: {type: text,    required: true}
```

**The check.** It runs in the producer's **CI** (continuous integration: the automatic checks that run on every proposed code change before it is merged). It compares the new schema with the contract:

- **Compatible** change, such as adding an optional `coupon` column: existing consumers keep working, so it **passes**.
- **Breaking** change, such as renaming or dropping `amount` or changing its type: it **fails**, and the change cannot be merged.

So the break is caught at the source, before any data is written, instead of in a consumer's job at night.

**When a breaking change is really needed**, the producer publishes a **new version** (`orders v2` with `total`) alongside v1, consumers move over, and only then is v1 retired.

A contract can also state expectations about the data itself, such as "amount is never negative" or "updated within one hour", checked with the same validation checks you already run in pipelines.

**Judgment for interviews:** a contract is as much about **ownership** as schema. It names who to call, and it makes the producer responsible for not breaking consumers.

> A data contract is a versioned agreement on a dataset's schema, quality and owner between producer and consumers. A check in the producer's CI compares every change with it: compatible changes pass, breaking ones are blocked unless shipped as a new version.
