An Auto Scaling group runs as many instances as its **desired capacity** says. A **scaling policy** is the rule that changes that number. There are three common kinds, and they differ in what triggers the change.

**Target tracking: a thermostat.** You pick a metric and a target, for example "keep average CPU at 50%". When CPU is above 50% the group adds instances; below, it removes them, roughly in proportion:

```text
4 instances at 65% CPU, target 50%
4 x 65 / 50 = 5.2  ->  about 6 instances
```

It is the simplest policy and the usual default. Good metrics are ones that grow with load, such as CPU or requests per instance.

**Step scaling: your own rules.** An alarm watches a metric, and you define steps for how hard to react:

```text
CPU > 70%  ->  add 2
CPU > 85%  ->  add 3
CPU < 30%  ->  remove 1
```

More control, but you must tune the numbers yourself.

**Scheduled scaling: a calendar.** You set capacity by time: "at 08:00 set desired to 8, at 18:00 set it to 2". Capacity is ready **before** a predictable rush, but a schedule cannot see a surprise spike.

**Why the difference matters.** Target tracking and step scaling are **dynamic**: they react to a metric that has already risen. A new instance takes minutes to boot and warm up, so a sudden rush is briefly served by too few instances. A schedule acts in advance but only for patterns you know about.

**The usual answer: combine them.** Use a schedule for known patterns, such as the weekday morning rush, and target tracking for everything else. Set sensible minimum and maximum bounds so a bad metric cannot scale you to zero or to a huge bill. AWS also offers predictive scaling, which learns the daily pattern from history and scales ahead of it.

> Target tracking keeps a metric near a target, like a thermostat. Step scaling adds or removes set amounts when alarm thresholds are crossed. Scheduled scaling changes capacity at fixed times. Dynamic policies react after load rises; schedules prepare for known load. Combine them.
