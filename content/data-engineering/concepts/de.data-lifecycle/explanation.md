The **data lifecycle** is the path every piece of data takes, from the moment it is created to the moment someone uses it. It has five stages: **generate, ingest, store, transform, serve**.

Why care: "Walk me through the data engineering lifecycle" is a common opening question. It also gives you a map: every tool and topic in this course belongs to one of these stages.

Follow one order through all five:

```
generate   customer checks out -> row in the shop database
           (order 1001, Pune, 25.00)
ingest     tonight's pipeline copies new orders into the platform
store      kept raw, then as clean tables, in a lake or warehouse
transform  joined with customers, summed per city per day
           (Pune, 2026-01-05, 50.50)
serve      the "revenue by city" dashboard reads that table
```

1. **Generate.** A source system creates the data: the shop app, the payment system, a phone app. Application teams build and own these. The data engineer does not control them.
2. **Ingest.** Copy the data from the sources into the data platform, on a schedule (every night) or continuously.
3. **Store.** Keep it somewhere safe and queryable, such as a data lake (cheap storage for raw files) or a data warehouse (a database built for analysis). Storage sits **underneath** every other stage: data is stored before and after each step.
4. **Transform.** Clean, combine and summarise it into something useful, such as daily revenue per city.
5. **Serve.** Deliver it to the people and programs that use it. Analysts read it through dashboards or SQL queries. Data scientists use it to train models. Apps read it too.

**Who owns what.** The data engineer owns ingest through serve. Generation belongs to other teams, which is why the engineer agrees with them on what the data will look like.

**Problems flow downstream.** Suppose the app team renames the `city` column to `town`. Nothing breaks at generation. The transform finds no `city` and produces blanks, and people first notice at serving, when the dashboard shows empty cities. So a data engineer watches the whole chain, not just one step.

> The lifecycle is generate, ingest, store, transform, serve. Source apps generate data; I ingest it into the platform, store it, transform it into useful tables and serve it to dashboards, models and apps. Storage underlies every stage.
