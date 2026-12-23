Aurora has two options that stretch its design in different directions: **Serverless** stretches capacity over time, and **Global Database** stretches the data over regions.

**Aurora Serverless: capacity that follows load.** A normal Aurora instance has a fixed size. If traffic is spiky, you either pay for a big instance that sits idle most of the day or risk a small one being swamped at peak. With Serverless, capacity is measured in **ACUs** (Aurora capacity units: a slice of memory with matching CPU). You set a minimum and a maximum, and Aurora adds or removes capacity within seconds as load changes, without dropping connections. You pay per second for the capacity actually used.

- Good for: unpredictable or spiky traffic, new apps whose load is unknown, development databases idle at night.
- Not ideal for: steady, high load around the clock, where a fixed instance is usually cheaper.

You can mix both in one cluster, for example a fixed writer and Serverless readers.

**Global Database: one database, several regions.** Your Aurora cluster lives in one region, so users on another continent wait for every query to cross an ocean. A **Global Database** adds **secondary regions**. Aurora copies changes at the storage layer, not through the database engine, and the copy usually lags **under a second**.

```text
primary region:    writer + storage   <- all writes
secondary region:  readers + storage  <- local reads, < 1 s behind
```

- **Local reads.** Users near a secondary region read from it with low delay. Writes still go to the primary region.
- **Disaster recovery.** If the whole primary region fails, you **promote** a secondary region to take writes, typically within minutes. Because copying is asynchronous, the last moment of writes, usually under a second, may be lost. A planned switchover, such as a drill, waits for the copy to catch up and loses nothing.

**Trade-offs.** Global Database costs a full extra cluster per region plus cross-region data transfer. Writes are not local everywhere: it is one writer region, many reader regions.

> Aurora Serverless auto-scales capacity between a min and max and bills per second, ideal for spiky load. Aurora Global Database replicates storage to other regions with usually under a second of lag, for local reads and fast regional disaster recovery by promoting a secondary.
