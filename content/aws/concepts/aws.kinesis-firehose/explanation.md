**Amazon Data Firehose** (usually still called Kinesis Data Firehose) takes a stream of records and delivers it, in batches, to a destination such as S3, Redshift or OpenSearch. You write no code to read the stream.

Why care: "Kinesis Data Streams vs Firehose?" is a classic question, and Firehose is the simplest way to land logs and events in a data lake.

**What you do vs what Firehose does.** With Data Streams you size **shards** (the stream's units of capacity) and write a consumer that reads records, groups them, retries failures and writes files. With Firehose you only create a **delivery stream** with a destination. Producers send records to it, directly or from a Kinesis data stream, and it scales by itself.

**The buffer.** Firehose collects incoming records in a **buffer** and writes one batch, for S3 one file, when either limit is reached first:

```text
buffer limits (illustrative): 5 MB or 60 seconds

busy:  5 MB arrives in 20 s   -> file written at 20 s (size limit)
quiet: 1 MB arrives in 60 s   -> file written at 60 s (time limit)
```

So delivery is **near real time**: a record can wait up to the time limit before it lands. On the way, Firehose can call a Lambda function to clean each record, convert JSON to Parquet, and write files under date-based prefixes such as `clicks/dt=2026-12-23/`, ready for Athena.

**Streams vs Firehose.**

| | Data Streams | Firehose |
|---|---|---|
| consumer code | you write it | none |
| latency | under a second | up to the buffer interval |
| replay, many readers | yes | no |
| job | process the stream | deliver it somewhere |

**Analysing the stream itself.** When you need answers while data flows, such as clicks per minute or alerts, you run a stream-processing app. AWS offers Managed Service for Apache Flink for this, formerly called Kinesis Data Analytics.

**The trade-off:** a very short buffer interval gives fresher data but many small files, which make later queries slower.

> Firehose is managed delivery: records are buffered and written in batches to S3, Redshift or OpenSearch when a size or time limit is hit. No consumer code or shards, but near-real-time delivery and no replay; Data Streams is for custom real-time processing.
