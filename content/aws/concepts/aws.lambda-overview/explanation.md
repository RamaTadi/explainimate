**AWS Lambda** runs a piece of your code, a **function**, only when something calls it. There is no server for you to start, patch or size, and when nothing calls it you pay nothing for compute.

**Why care:** "What is Lambda, how is it billed, and EC2 or Lambda?" are among the most common AWS interview questions.

**What you upload.** A **handler**, the function Lambda calls, plus your code and libraries:

```python
import json

def handler(event, context):
    name = event.get("name", "world")       # the event's data
    return {"statusCode": 200, "body": json.dumps({"hello": name})}
```

The `event` holds the data from whatever called it. You also pick a **memory** size (more memory also brings more CPU) and an **execution role**: an IAM role that says what the function may touch, such as one S3 bucket.

**What calls it.** Events: an HTTP request through API Gateway, a file landing in S3, a message on a queue, a timer.

**How it runs.** On a call, AWS prepares an **execution environment** (a small, isolated sandbox with your code loaded), runs the handler and returns the result. It keeps the environment around a while and reuses it for later calls. If 100 requests arrive at once, Lambda runs 100 copies side by side, each handling one request. This is called **concurrency**.

**How you pay.** Per request, plus run time in **milliseconds** multiplied by the memory you chose. An EC2 instance bills for every second it is running, busy or idle.

**Limits that shape the choice.**
- One call can run at most **15 minutes**.
- Functions should be **stateless**: environments come and go, so keep data in a database or S3, not in memory.
- The first call into a new environment is slower, a **cold start**.

**Lambda or EC2?** Lambda for event-driven, spiky or quiet workloads and short tasks. EC2 for long-running processes, steady heavy traffic (an always-busy server is often cheaper), or full control of the machine.

> Lambda runs your function only when an event calls it, scales by running more copies in parallel, and bills per request and per millisecond of run time times memory, with nothing for idle time. Calls are capped at 15 minutes, so long or steady heavy work often suits EC2.
