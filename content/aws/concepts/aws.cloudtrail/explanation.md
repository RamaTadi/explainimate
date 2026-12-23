**CloudTrail** records **who did what** in your AWS account. It is the audit log you open when something changed and nobody admits to it.

**Everything is an API call.** Clicking in the AWS console, typing an AWS CLI command and running code with an SDK all end up as the same thing: a request to an AWS API, such as `DeleteBucket`. Because every action passes through those APIs, one service can record all of them.

**One event per call.** CloudTrail stores each call as an **event** with:
- **who**: the identity that made it, an IAM user or role,
- **what**: the action and its details, such as which bucket,
- **when**, and **from where**: the source IP address or AWS service,
- **result**: whether it succeeded or failed.

```text
eventTime:       2026-12-20T03:12:44Z
eventName:       DeleteBucket
userIdentity:    role/deploy-bot
sourceIPAddress: 203.0.113.7
bucketName:      prod-invoices
```

**Where events are kept.**
- **Event history**: calls that create, change or delete resources (**management events**) are recorded automatically and searchable for the last 90 days.
- **A trail**: for longer storage you create a trail, which copies events as files into an S3 bucket, and optionally into CloudWatch Logs so you can alarm on risky calls.
- Busy actions such as reading individual S3 objects (**data events**) are not recorded unless you turn them on.

**Finding the culprit.**

```python
ct = boto3.client("cloudtrail")
ct.lookup_events(LookupAttributes=[
    {"AttributeKey": "EventName", "AttributeValue": "DeleteBucket"}])
```

The result names the role, the time and the IP address.

**CloudWatch vs CloudTrail.** CloudWatch watches how things **perform**: metrics, application logs, alarms. CloudTrail records who **changed** your account. Interviewers ask this a lot.

**Protect the trail.** Store it in a separate, locked-down account, so someone who breaks in cannot erase their own tracks.

> CloudTrail records every AWS API call as an event: who, what, when, from where, and the result. Recent management events are kept by default; a trail stores them in S3 for the long term. CloudWatch tells you how things perform; CloudTrail tells you who did what.
