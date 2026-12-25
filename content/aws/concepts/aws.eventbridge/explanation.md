**EventBridge** is an **event bus**: a central place where services drop **events**, small JSON records saying "something happened". **Rules** on the bus look at each event's content and send the matching ones to **targets**, such as a Lambda function, an SQS queue, an SNS topic or a Step Functions workflow.

Why care: "EventBridge vs SNS?" and "How do you run a job on a schedule?" are common AWS questions, and both answers are here.

**An event and a rule.**

```text
event: { "source": "shop.orders", "detail-type": "OrderPlaced",
         "detail": { "orderId": 42, "country": "DE" } }

rule pattern: { "detail-type": ["OrderPlaced"], "detail": { "country": ["DE"] } }
target: the tax-calculation Lambda function
```

**How it works.**
1. A producer puts an event on the bus. It does not know who, if anyone, is interested.
2. Every rule compares the event against its **event pattern**, a JSON shape listing the values to match. A rule can match on any field, including fields deep inside `detail`.
3. Each matching rule sends the event to its targets. One event can match several rules; an event that matches none is simply ignored.

**Where events come from.** Your own apps, but also AWS services themselves (for example "an EC2 server stopped") and partner SaaS products. That makes EventBridge the natural glue for reacting to things happening in your account.

**Schedules.** EventBridge can also fire on a timetable instead of an event, with a **cron expression** (a standard way to write "every day at 02:00") or a rate such as "every 5 minutes". This is the usual serverless answer to "run a job on a schedule": a schedule invoking a Lambda function.

**EventBridge vs SNS.**
- SNS: a topic copies every message to all subscribers; very high throughput and low latency; simple fan-out.
- EventBridge: rules route by content to different targets; built-in AWS and SaaS events; can archive events and replay them later. It adds a little more delay than SNS.

Neither stores messages for a consumer to pull later, so put an SQS queue behind a target when the consumer needs a buffer.

> EventBridge is an event bus: producers put JSON events on it, and rules with event patterns match on content and route each event to targets like Lambda, SQS or Step Functions. Use it for content-based routing, AWS service events and schedules; use SNS for simple high-volume fan-out.
