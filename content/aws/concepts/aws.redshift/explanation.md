**Amazon Redshift** is a **data warehouse**: a SQL database built for analytics (OLAP), such as revenue by country over three years, rather than for an app's small reads and writes.

Why care: "Redshift vs RDS?" and "Redshift vs Athena?" are standard questions, answered by how Redshift runs a query.

**The cluster.** A Redshift cluster has one **leader node** and several **compute nodes**. Each compute node is split into **slices**, each with its own share of CPU, memory and disk. Every table's rows are spread across all slices. Inside a slice, data is stored **column by column** and compressed, so a query reads only the columns it uses.

**Running a query.** Take `SELECT SUM(amount) FROM orders;` on a cluster with four slices.

1. The query arrives at the leader. It plans the work and sends the same small task to every slice.
2. Every slice scans only its own part of the `amount` column, all at the same time. With illustrative numbers, they find 50, 125, 50 and 80.
3. The slices send these **partial results** to the leader, which adds them: 305.

This is **MPP** (massively parallel processing): many slices each do a small part. Add nodes, and each slice holds less, so big scans get faster.

**Where rows live matters.** A **distribution key** decides which slice each row goes to. If `orders` and `customers` are both distributed on `customer_id`, matching rows sit on the same slice and a join happens locally. Otherwise rows must be shipped between nodes over the network first, which is the classic cause of slow Redshift joins.

**Redshift vs RDS.** RDS (and Aurora) store whole rows and are tuned for many tiny transactions. Redshift is slow at single-row inserts and updates but fast at scanning billions of rows. Use RDS to run the app, Redshift to analyse its data.

**Redshift vs Athena.** Athena queries files in S3 and charges per query, with nothing running in between. Redshift keeps data in its own tuned storage and is built for heavy, join-rich queries that dashboards run all day. Redshift can also read S3 files directly.

> Redshift is a columnar, massively parallel data warehouse. The leader node plans each query and splits it across compute-node slices that scan their share in parallel; distribution keys keep join partners together. Use it for heavy, constant analytics, RDS for transactions, Athena for ad hoc queries on S3.
