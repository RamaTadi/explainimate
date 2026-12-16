**Big data** is data that one ordinary computer and its usual tools cannot keep up with. It outgrows a machine in three ways, called **the 3 Vs: volume, velocity and variety**.

Why care: "What is big data and what are the 3 Vs?" is a classic fresher question, and each V explains why a common data engineering tool exists.

**Volume: how much data there is.** Picture a website that logs every click. With illustrative numbers:

```
2,000 click events per second x 86,400 seconds = 172.8 million events a day
at about 1 KB each                             = about 173 GB a day
over a year                                    = about 63 TB
a laptop's 1 TB disk is full in about 6 days
```

The fix: split the data and the work across **many machines**, each handling a share, and combine their results.

**Velocity: how fast data arrives, and how fast you must react.** Those 2,000 events a second never stop. A fraud check on a card payment must answer in seconds, not tomorrow. The fix: process data **continuously** as it arrives, instead of once a night.

**Variety: how many different shapes arrive.** Orders come as table rows, app events as JSON, servers write log lines, customers upload photos. A tool that only reads one table format cannot handle the rest. The fix: storage that accepts **any format** as it is, such as a data lake (cheap storage for raw files), plus steps that turn each shape into tables later.

**Big data is relative.** It is about your tools, not a magic size. One 5 MB CSV file a day is not big data on any V: small, slow and one shape. A single machine and ordinary tools are the right choice there, and simpler. Reach for many machines and streaming only when a V actually outgrows one machine.

Some lists add more Vs, such as **veracity** (how trustworthy the data is). The core three are the ones that shape the tools.

> Big data is data one machine can't keep up with. Volume is how much, velocity is how fast it arrives and must be processed, variety is how many shapes. The fixes: spread work across many machines, process continuously, and store any format to parse later.
