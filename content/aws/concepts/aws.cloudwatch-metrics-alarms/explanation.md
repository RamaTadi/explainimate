**CloudWatch** is AWS's monitoring service. It collects **metrics**, named series of numbers over time such as an instance's CPU use, shows them as graphs on **dashboards**, and lets **alarms** act when a number goes wrong.

**Metrics arrive by themselves.** AWS services publish their own metrics. An EC2 instance reports `CPUUtilization`, network traffic and disk activity at a fixed interval, without you installing anything.

**An alarm watches one metric.** You give it a rule:

```text
metric:    CPUUtilization of instance web-1
statistic: average over each 5-minute period
condition: > 80%  for 3 periods in a row
action:    notify SNS topic "on-call"
```

**The three states.** An alarm is always in exactly one:
- **OK**: the condition is not met.
- **ALARM**: the condition has been met.
- **INSUFFICIENT_DATA**: not enough data points to decide, for example the instance is stopped.

**Why "3 periods in a row".** CPU spikes for a moment all the time. If one high reading fired the alarm, people would be woken up for nothing and soon start ignoring it. Requiring the breach to last filters out the noise. The trade-off: a longer window means slower alerts.

**Actions.** When the state changes, the alarm can:
- publish to an **SNS topic** (Simple Notification Service, which sends email, SMS or pages to whoever is subscribed),
- trigger an Auto Scaling policy to add instances,
- stop, reboot or recover an EC2 instance.

You can also notify on the return to OK, so the team knows the problem cleared.

**The memory gotcha.** Memory use is **not** a default EC2 metric. AWS sees the instance from outside: CPU, network and disk are visible there, but how memory is used is known only to the operating system inside. Install the **CloudWatch agent** on the instance to publish memory as a custom metric, then alarm on it like any other.

> CloudWatch collects metrics and shows them on dashboards. An alarm watches one metric and goes from OK to ALARM when a threshold is breached for several periods in a row, then acts: notify an SNS topic, scale, or recover an instance. Memory needs the CloudWatch agent.
