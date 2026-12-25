**Data Vault** is a way to model the middle layer of a warehouse, where data from many source systems is combined and kept with full history. It splits every entity into three kinds of tables: **hubs**, **links** and **satellites**.

Why care: "What is Data Vault?" comes up in mid-level interviews at companies with many source systems and strict audit needs.

**The three table types**, using one customer and one order:
- A **hub** holds unique **business keys**: the identifiers the business uses, like customer `C1` or order `O500`. One row per key, plus when it was first loaded and from which source.
- A **link** holds a relationship between keys: "customer `C1` placed order `O500`".
- A **satellite** holds the descriptive attributes of a hub or link, such as name and city, each row stamped with its **load time**.

```sql
-- sat_customer
customer_id | name | city   | loaded_at
C1          | Asha | Pune   | 2026-03-01
C1          | Asha | Mumbai | 2026-06-10   -- a change: new row
```

**Insert-only.** Nothing is ever updated. When Asha moves, a new satellite row arrives and the old one stays, so you can always answer "what did we know, and when?". That full, auditable history is the main reason teams pick Data Vault.

**New sources are cheap.** A CRM (customer relationship management) system starts sending a loyalty tier. You add a new satellite, `sat_customer_crm`, on the same hub. Existing tables and loads do not change.

**The cost: many tables and joins.** Even "customer name and city" needs a hub joined to a satellite, picking the latest row. So nobody queries the vault directly. Teams build **star-schema marts** on top of it: `dim_customer` is made from the hub plus the latest satellite rows.

**When to use it.** Data Vault suits large warehouses with many changing sources and audit requirements. For a small team with a few sources, staging models feeding a star schema are usually simpler.

> Data Vault models the integration layer with hubs for business keys, links for relationships and satellites for attributes over time. It is insert-only, so history is complete and new sources are just new satellites; star-schema marts are built on top for querying.
