**Data engineering** is building and running the systems that get data from where it is created to the people and programs that need it: collected, cleaned, stored and delivered on time.

Why care: "What does a data engineer do?" opens almost every data interview, and the answer frames everything else in this course.

**The problem.** A company creates data everywhere. The shop's database records orders. The payment system records charges. The website logs every click. Partners send files. Each source uses its own format, and none of it is ready to analyse: dates are written three ways, some rows repeat, some values are missing.

**What the data engineer builds.** A **pipeline**: a chain of automatic steps that runs on a schedule, for example every night.

1. **Collect** copies of the data from each source.
2. **Clean** it: one date format, no duplicate rows, missing values handled.
3. **Store** it in a place built for analysis, such as a **data warehouse** (a database designed for big read-only questions).
4. **Deliver** tidy tables to the people and programs that use them.

```
raw orders:  "05/01/26", "2026-01-05", null, duplicate row
ready table: order_date = 2026-01-05, one row per order
```

**Who uses the result.**
- A **data analyst** answers business questions with SQL and dashboards: "Why did sales drop in March?"
- A **data scientist** builds models that predict: "Which customers will cancel?"
- **Applications** read it too, for example a "recommended for you" panel.

The engineer's product is **trustworthy, on-time data**, not the report or the model. So the work does not end when the pipeline is written. It runs every day, and things break: a source changes its format, a load fails at 2 a.m. The data engineer notices, fixes the step and reloads the missing data, so the analyst's dashboard is right the next morning.

A useful picture is a factory. Raw materials arrive by truck from many suppliers. The engineer designs the conveyor belts and machines that turn them into clean parts, and keeps them running. The analysts, scientists and apps are the customers who build things from those parts.

> A data engineer builds and runs reliable pipelines that collect data from many sources, clean it, store it for analysis and deliver it on time. Analysts and data scientists then use that data for reports and models.
