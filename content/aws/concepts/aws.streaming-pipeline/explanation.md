A **real-time analytics pipeline** on AWS moves events, such as website clicks, from users to a dashboard within minutes, while keeping the full history cheaply in S3.

Why care: "Design clickstream analytics" is a common mid-level system-design question, and "How do you get logs into S3 near real time?" is its fresher-level cousin.

**The standard design.**

```text
browsers -> Kinesis data stream -> Firehose -> S3 (Parquet, by date)
                  |                            -> Glue table -> Athena -> dashboard
                  +-> stream app (Flink or Lambda) -> alerts in seconds
```

1. **Ingest.** Each click is a small JSON event sent to a **Kinesis data stream**. The stream absorbs bursts and lets several independent readers consume the same events.
2. **Deliver.** **Firehose** reads the stream, buffers events until a size or time limit, converts them to Parquet (a column-based file format) and writes files under date prefixes such as `dt=2026-12-23/`.
3. **Describe.** A Glue Data Catalog table records the files' columns and date partitions.
4. **Query.** **Athena** runs SQL on those files, for example clicks per page in the last hour. A dashboard tool such as QuickSight reruns the query every few minutes.
5. **React fast.** A second reader on the same stream, a stream-processing app, counts checkout errors per minute and raises an alert in seconds without waiting for files.

**Where the delay comes from.** The stream adds under a second. The Firehose buffer adds up to its interval, often a minute or more. Each Athena query takes seconds, and the dashboard waits for its next refresh. So the dashboard is **minutes fresh, not instant**. Anything that needs seconds belongs on the streaming branch.

**The trade-offs an interviewer probes.**
- A shorter buffer gives fresher data but many small files, which slow Athena down.
- Parquet plus date partitions let each query read only the columns and days it needs. Athena bills by data scanned, so this also cuts cost.
- S3 keeps every event cheaply, so you can recompute any metric later.

> Clicks go into a Kinesis stream; Firehose batches them into date-partitioned Parquet in S3; a Glue table plus Athena power a dashboard that is minutes fresh. A second stream reader handles alerts that need seconds.
