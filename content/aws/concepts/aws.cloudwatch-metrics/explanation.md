A **CloudWatch metric** is a series of numbers over time. Each entry is a **data point**: a timestamp and a value, such as "12:05, CPU 42%". CloudWatch is AWS's monitoring service, and metrics are its raw material for graphs and alarms.

**How a metric is named.** Three parts identify it:

```text
namespace:  AWS/EC2           (a group of related metrics)
name:       CPUUtilization
dimension:  InstanceId = i-0abc   (which thing is measured)
```

The same name with a different instance ID is a different metric, so each instance has its own line.

**Points arrive by themselves.** AWS services publish their own metrics at a fixed interval. For an EC2 instance that is every 5 minutes by default, or every minute if you turn on detailed monitoring. You install nothing for CPU, network or disk activity.

**Statistics summarise a period.** A graph or alarm looks at the data in **periods**, say 5 minutes, and reduces each period to one number with a **statistic**: Average, Maximum, Minimum, Sum or a percentile. The choice matters:

```text
values in one period (illustrative): 20 25 95 30 30
Average = 40    Maximum = 95
```

The average hides the spike; the maximum shows it.

**The memory gotcha.** Memory use is not a default EC2 metric. AWS measures the instance from **outside**: it sees CPU time and the traffic going to the network and disks. How memory is used is known only to the operating system **inside**. The **CloudWatch agent**, a small program you install on the instance, reads memory and disk space from the operating system and sends them in.

**Custom metrics.** Anything you can count, you can publish:

```python
import boto3
cw = boto3.client("cloudwatch")
cw.put_metric_data(Namespace="Shop", MetricData=[
    {"MetricName": "OrdersPlaced", "Value": 1, "Unit": "Count"}])
```

It then behaves like any built-in metric: graph it, alarm on it.

> A CloudWatch metric is a time series of data points named by namespace, metric name and dimensions. AWS services publish their own; you summarise periods with a statistic. Memory is not included for EC2 because AWS sees the instance from outside: the CloudWatch agent or custom metrics fill the gap.
