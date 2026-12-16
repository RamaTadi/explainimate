**Hadoop** is an open-source system for storing and processing data too big for one machine, using a **cluster** (a group of ordinary machines working together). It has two parts worth knowing: **HDFS** stores the data, **MapReduce** processes it.

Why care: interviewers still ask "What is Hadoop, and is it still used?" and "HDFS vs S3?". Its ideas live on in every modern tool.

**HDFS (Hadoop Distributed File System).** A huge file is split into large **blocks**. Each block is copied to several machines, usually three. A master server called the **NameNode** keeps the map of which machine holds which block. If a machine dies, every block still has copies elsewhere, and HDFS makes new copies to get back to three. Nothing is lost.

**MapReduce.** To total sales per city in a file of `city,amount` lines, you write two small functions:

```python
def map_line(line):            # runs on the machines holding the blocks
    city, amount = line.split(",")
    return (city, float(amount))     # ("Pune", 10.0)

def reduce_city(city, amounts):     # runs once per city
    return (city, sum(amounts))      # ("Pune", 19.0)
```

1. **Map**: each machine runs `map_line` on the blocks it already stores. The code travels to the data, not the data to the code.
2. **Shuffle**: all pairs with the same key are sent to the same machine.
3. **Reduce**: each group is combined, so Pune's 10, 7 and 2 become 19.

**Why it is now legacy.**
- MapReduce writes its intermediate results to disk between steps, so jobs with many steps are slow.
- Storage and processing live on the same machines. Need more disk? Buy whole servers.

Today most teams keep files in **object storage** (like S3), which is managed, cheap and grows separately from processing, and they process with **Spark**, which keeps intermediate data in memory. The core idea survives: split the data, work on the pieces in parallel, combine the results. HDFS still runs in some company-owned data centres.

**HDFS vs S3.** HDFS is a real file system on the cluster's own disks, with real folders, run by your team. S3 is a separate, managed object store with flat keys and whole-object writes, and capacity is practically unlimited.

> Hadoop stores huge files in HDFS as replicated blocks across many machines and processes them with MapReduce: map where the data lives, shuffle by key, reduce. Today object storage and Spark replace it, but the split-and-parallelise idea remains.
