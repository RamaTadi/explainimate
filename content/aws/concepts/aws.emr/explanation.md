**Amazon EMR** gives you a cluster of EC2 instances with big-data frameworks, such as **Spark**, already installed and wired together. You choose the machines and the software; AWS sets them up.

Why care: when data is too big for one machine, you need a cluster, and "Glue or EMR?" is a common data-engineering question.

**The nodes.** An EMR cluster has three kinds of node:

- **Primary node**: the coordinator. It accepts jobs and hands out the pieces.
- **Core nodes**: run the work and also hold the cluster's own disk storage, called **HDFS** (Hadoop Distributed File System).
- **Task nodes**: run work only and store nothing. Losing one loses no data, so they are a good fit for **Spot instances**, spare EC2 capacity sold cheaply that AWS can take back at short notice.

**A transient cluster.** The common pattern for a nightly job:

1. EMR launches the cluster.
2. You submit the Spark job as a **step**. Spark reads input from S3, splits the work across core and task nodes, and processes the pieces in parallel.
3. The job writes its output back to S3.
4. The cluster **terminates** itself. You stop paying for the machines.

This works because **storage is separate from compute**: the data lives in S3, not on the cluster. Anything written only to the cluster's own disks is lost when it shuts down, so inputs and outputs go to S3. Clusters that serve many users all day are left running instead.

**Glue or EMR?**

| | Glue | EMR |
|---|---|---|
| servers | none: serverless Spark | a cluster you size and tune |
| control | little | full: versions, settings, other frameworks |
| best for | routine ETL with little upkeep | big, heavy or custom workloads |
| cost lever | pay per worker-second | Spot task nodes, right-sizing |

Glue is quicker to set up. EMR costs more effort but can be cheaper for large, steady workloads and runs tools Glue does not offer. EMR also has a serverless option, which removes cluster management while keeping EMR's flexibility.

> EMR is a managed cluster of EC2 instances running Spark and other big-data tools: a primary node coordinates, core nodes compute and store, task nodes only compute and suit Spot. Keep data in S3 so clusters can be transient. Choose Glue for low-upkeep ETL, EMR for control and heavy workloads.
