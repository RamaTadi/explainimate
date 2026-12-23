When you create an EBS volume you pick a **volume type**. The types differ in what they are fast at and what they cost, so the choice comes down to how your program reads and writes.

**Why care.** "gp3 vs io2 vs HDD?" is a common question, and the wrong type either wastes money or makes a database crawl.

**Two dials to measure a workload.**
- **IOPS** (input/output operations per second): how many separate small reads and writes per second. It matters for **random access**, such as a database jumping between rows.
- **Throughput**: how much data moves per second, in megabytes. It matters for **long sequential reads**, such as scanning a big log file from start to end.

**Two kinds of disk underneath.**
- **SSD** (solid-state drive): no moving parts, so jumping around is fast. High IOPS.
- **HDD** (hard disk drive): a spinning disk. Cheap per gigabyte and good at long sequential runs, slow when it has to jump.

**The four types to know.**

```text
gp3  general purpose SSD    the default: boot disks, apps, most databases
io2  provisioned IOPS SSD   busy critical databases: high, consistent IOPS
st1  throughput HDD         big sequential reads: logs, data pipelines
sc1  cold HDD               cheapest: large data read rarely
```

- **gp3** gives a solid baseline, and you can raise IOPS and throughput separately from the size. Start here.
- **io2** lets you reserve a high IOPS level that stays consistent, with the highest durability. You pay for that reservation.
- **st1** and **sc1** are cheap per gigabyte but poor at random access, and they **cannot be boot volumes**.

**How to choose.**
1. Many small random reads and writes, and steady low latency matters: **io2**.
2. Huge files read front to back: **st1**; rarely read at all: **sc1**.
3. Everything else: **gp3**.

Measure before upgrading: start on gp3, watch the volume's metrics, and move only when you can show the need.

> Pick by access pattern: IOPS for small random reads, throughput for large sequential ones. gp3 SSD is the default, io2 SSD buys high consistent IOPS for busy databases, and st1/sc1 HDDs are cheap for large sequential or cold data but can't boot.
