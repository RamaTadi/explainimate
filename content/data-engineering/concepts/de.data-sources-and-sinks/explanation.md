A **source** is any system a pipeline reads data from. A **sink** is any system it writes data to. Every pipeline connects at least one source to at least one sink.

Why care: the first question about any pipeline is "where does the data come from, and where does it go?" Each kind of source is read in a different way.

**The four common sources.**

1. **Application databases.** The app's own tables: orders, customers, payments. The pipeline reads them by running a SQL query, such as "all orders changed since yesterday".
2. **APIs.** An API (application programming interface) is a service you ask for data over the internet, such as a payment provider. It answers in JSON, usually one page of results at a time, so the pipeline asks again and again until it has every page.
3. **Files.** A partner drops a CSV file into a shared folder every night. The pipeline picks up each new file when it arrives.
4. **Event streams.** An **event** is a small message sent each time something happens: a click, a tap, a sensor reading. Events never stop arriving, so the pipeline keeps listening.

```
source                 how the pipeline reads it
app database           SELECT * FROM orders WHERE updated_at >= '2026-01-05'
payment API            GET /charges?page=1, then page=2, ...
partner files          new file sales_2026-01-05.csv appears
click events           {"event": "click", "page": "/cart"} ... forever
```

**Sinks.** The most common sink is a **data warehouse**, a database built for analysis. Others are a **data lake** (cheap storage that keeps raw files), another application's database, or a search index.

**Source and sink are roles, not kinds of system.** The warehouse is the sink of the pipeline that loads it. It is also the source of the next pipeline, for example the one that feeds a sales dashboard. So "is the warehouse a source or a sink?" has one honest answer: it depends on which pipeline you mean.

Knowing the source tells you how to read it: query it, ask the API page by page, wait for files, or listen to events. Knowing the sink tells you what shape the output must have.

> A source is any system a pipeline reads from, such as an app database, an API, files or an event stream. A sink is where it writes, such as a warehouse or lake. They are roles: one pipeline's sink is often the next one's source.
