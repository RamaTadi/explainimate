ETL and ELT do the same three jobs. The only difference is **where the transform runs**: on the pipeline's own machine before loading (ETL), or inside the warehouse after loading (ELT). So the choice comes down to a few questions.

Why care: "When would you still choose ETL?" is the follow-up interviewers ask right after "What is ELT?". A good answer shows judgment, not a slogan.

**Default to ELT when** the target is a cloud warehouse with plenty of compute, and the transforms can be written in SQL. You keep the raw data, can re-run transforms when rules change, and analysts can read the SQL.

**Transform before loading (ETL) when:**

1. **Sensitive data must not land.** Card numbers, national ID numbers or health details may have to be masked or removed before they reach a place many people can query. "Masked" means hidden or replaced, for example by a one-way scrambled code called a hash. Loading them raw and cleaning later is too late.
2. **The target can't do the work.** A small application database, a CRM (customer relationship management) tool or an API has no spare compute for big transforms. Sometimes warehouse compute is simply too expensive for the volume.
3. **The work isn't SQL.** Parsing PDFs or images, calling another service, or complex Python logic belongs in a processing job, not a SQL statement.

A fourth reason is volume: if a huge raw stream is mostly noise, filtering it first saves storage.

**What most teams really do: both.** A light transform happens before loading, and the heavy one after:

```text
extract -> mask card numbers, fix types -> load raw -> SQL models in warehouse
           (small T before load)                       (big T after load)
```

This is still called ELT, because the business logic lives in the warehouse. But it is honest about the small transform on the way in.

**Judgment for interviews:** answer with the questions, not a favourite. "Where should the transform run, given privacy rules, the target's power and the kind of work?" shows you have built real pipelines.

> ETL and ELT differ in where the transform runs. Default to ELT with a powerful warehouse and SQL transforms. Use ETL when sensitive fields must be removed before loading, the target can't transform, or the work isn't SQL. Most pipelines mix both.
