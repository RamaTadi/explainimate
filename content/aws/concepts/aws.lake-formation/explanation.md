**AWS Lake Formation** gives a data lake database-style permissions. You grant users access to tables, specific **columns** and specific **rows**, and the query engines enforce it.

Why care: "How do you control column-level access in a data lake?" is a senior data-platform question, and the naive answer (S3 policies) does not work.

**The problem.** Your `orders` table is Parquet files in S3, registered in the Glue Data Catalog. S3 bucket policies and IAM policies decide access per **object** (per file): a user can read a whole file or nothing. They cannot hide the `email` column or the non-EU rows inside a file.

**The fix: grants in Lake Formation.** You register the S3 location with Lake Formation, then grant permissions on catalog objects, much like `GRANT` in a database:

```text
finance      SELECT on orders (all columns, all rows)
analyst-eu   SELECT on orders (order_id, region, amount)
             row filter: region = 'EU'
```

**How it is enforced.** An analyst runs `SELECT * FROM orders` in Athena (or Redshift Spectrum, EMR, Glue). The engine asks Lake Formation what this user may see. Lake Formation checks the grants and gives the engine short-lived credentials to read the files. The engine returns only the allowed columns and rows. Same table, same query, two different results: the analyst sees EU rows without `email`; finance sees everything.

**At scale: tags.** Instead of granting table by table, you tag data, for example mark the `email` column as personal data, and grant by tag. New tables with the same tags are covered automatically. Every access is also recorded in CloudTrail for audits.

**The catch.** It only works if Lake Formation is the only door. If a user also has direct S3 read access through IAM, they can download the raw files and see everything. Remove direct bucket access and query only through engines that support Lake Formation.

> Lake Formation adds a permission layer over the Glue Data Catalog: I grant table, column and row access (or grant by tag), and engines like Athena get temporary credentials and return only allowed data. I remove direct S3 access so nobody bypasses it.
