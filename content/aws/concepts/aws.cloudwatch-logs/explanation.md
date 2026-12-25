**CloudWatch Logs** is AWS's central store for log lines, the text messages programs write about what they are doing. It keeps them in one place, so they survive the servers that wrote them and can be searched together.

**Why not just keep logs on each server?** Servers are disposable. When an Auto Scaling group removes an instance, logs stored only on its disk vanish. A Lambda function has no server you can log in to at all. And searching ten machines one by one is slow.

**Three levels.**
- A **log event** is one line with a timestamp: `14:02:07 ERROR payment timeout`.
- A **log stream** is the sequence of events from **one source**, such as one instance.
- A **log group** holds all the streams of **one app**. Settings live here: who may read the logs and how long to keep them (**retention**). By default logs never expire, and you pay for storage, so set a retention such as 30 days.

**Getting logs in.**
- **Lambda**: no setup. Whatever the function prints is sent to its log group, named `/aws/lambda/<function-name>`, as long as its permissions allow writing logs.

```python
def handler(event, context):
    print("order 991 placed")   # appears in /aws/lambda/checkout
```

- **EC2**: install the **CloudWatch agent**, a small program that reads the log files you choose and ships each new line to a log group.

**Finding things.** A customer says checkout failed at about 14:02. Instead of scrolling, you filter the log group for `ERROR` in that time range, or use **Logs Insights**, a query language for filtering and counting across log groups.

**Alerting on logs.** A **metric filter** counts lines that match a pattern, for example `ERROR`, and publishes the count as a CloudWatch metric. Put an ordinary alarm on it, such as "more than 5 errors in 5 minutes", and you are paged when errors pile up.

> CloudWatch Logs stores log events in streams, grouped per app into log groups with retention. Lambda logs there automatically; EC2 needs the CloudWatch agent. Search with filters or Logs Insights, and turn patterns into metrics with metric filters so you can alarm on them.
