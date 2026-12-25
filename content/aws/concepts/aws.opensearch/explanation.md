**Amazon OpenSearch Service** runs OpenSearch for you: a search engine that finds documents by the words inside them, fast, even across millions of documents. AWS manages the cluster (the group of servers that store and search the data); you send it documents and queries.

Why care: "When would you use OpenSearch instead of the database?" is a common question for search boxes and log analytics.

**The problem with SQL.** Searching text in a relational database usually looks like this:

```sql
SELECT * FROM logs WHERE message LIKE '%timeout%';
-- the word can be anywhere, so every row is checked
```

A normal database index cannot help, so the query gets slower as the table grows. It also cannot rank results or forgive typos.

**How OpenSearch does it.** Each document you send, such as a log line in JSON, is split into words called **terms**. OpenSearch adds each term to an **inverted index**: a map from a term to the list of documents that contain it.

```text
"payment timeout user 42"  -> doc 1
"db timeout on orders"     -> doc 3

inverted index:
  timeout -> [1, 3]
  payment -> [1, 4]
```

Searching for `timeout` is now one lookup, not a scan. OpenSearch then gives each match a **relevance score** so the best ones come first. It also supports typo-tolerant ("fuzzy") matching, filters, and counts by field, and comes with OpenSearch Dashboards for charts over logs.

**Where it fits.** Use it for full-text search (products, tickets, documents) and log analytics. Do **not** use it as your main database: it has no multi-row transactions, and a new document becomes searchable after a short delay. The usual design keeps RDS or DynamoDB as the **source of truth** and copies changes into OpenSearch. If the search copy breaks, you rebuild it from the database.

The cost: you pay for the cluster's servers and storage, and you run a second copy of your data that must be kept in sync.

> OpenSearch Service is managed OpenSearch, a search engine built on an inverted index: each word maps to the documents containing it, so keyword search and log analytics stay fast and ranked. I keep the database as the source of truth and sync a searchable copy into it.
