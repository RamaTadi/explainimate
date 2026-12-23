The first request to a Lambda function is often much slower than the next ones. That slow first request is a **cold start**.

Why care? Interviewers ask about it constantly, and it decides where you put setup code and when serverless suits a latency-sensitive API.

```python
import boto3
s3 = boto3.client("s3")          # runs once per environment (setup)

def handler(event, context):     # runs on every request
    obj = s3.get_object(Bucket="photos", Key=event["key"])
    return {"size": obj["ContentLength"]}
```

**What happens.** Lambda runs your code inside an **execution environment**: a small, isolated virtual machine with the language runtime and your code loaded. When a request arrives and no idle environment exists, Lambda creates one. It downloads your code, starts the runtime (here Python), then runs everything outside the handler: imports and the `boto3` client. This setup phase is called **INIT**. Only then does it call the handler.

After the request, the environment is kept alive for a while. The next request **reuses** it, and only the handler runs: a **warm start**. The `s3` client already exists, so it is reused for free.

**When cold starts come back**
- **Bursts.** One environment handles one request at a time. If three requests arrive together and only one environment exists, Lambda creates two more, and both of those requests are cold.
- **After idle.** Environments that sit unused are shut down. The next request after a quiet period starts cold again.

**How to reduce them**
- Keep the package and imports small, so INIT is short.
- Create clients and database connections **outside the handler**, so warm requests reuse them.
- For latency-critical paths, use **provisioned concurrency**: Lambda keeps a number of environments initialised in advance. It removes cold starts up to that number, but you pay for those environments even when idle.

A common myth: a scheduled "keep-warm" ping does not prevent cold starts. It keeps roughly one environment warm, so any burst still creates cold ones.

> A cold start is the setup a new execution environment needs before its first request: download code, start the runtime, run code outside the handler. Warm environments are reused. Cold starts recur on bursts and after idle; I keep INIT small and use provisioned concurrency where latency matters.
