Some EC2 instance types come with an **instance store**: a disk physically inside the host computer your instance runs on. It is very fast, and it is **ephemeral**, meaning temporary: its data can vanish.

**Why care.** "EBS vs instance store?" is a classic first question, and real outages come from people keeping the only copy of their data on an instance store.

**The two disks side by side.**
- An **EBS volume** lives on separate storage servers and is reached over the network. Its data has its own life.
- An **instance store** sits in the same machine as your instance. There is no network hop, so it has very low delay and handles a huge number of reads and writes per second. Its cost is included in the instance price, and its size is fixed by the instance type.

**When the data disappears.** The disk belongs to the **host**, not to you.
- **Reboot**: the instance stays on the same host, so the data **survives**.
- **Stop, hibernate or terminate**: the data is **lost**. When a stopped instance starts again, it usually lands on a different host with an empty disk. The old host's disk is wiped for the next customer.
- **Host or disk failure**: the data is lost.

You also cannot detach an instance-store disk and attach it to another instance.

```text
                reboot   stop/start   terminate   host fails
EBS             kept     kept         kept*       kept
instance store  kept     LOST         LOST        LOST
* unless set to delete on termination (default for the root volume)
```

**What it is good for.** Data you can lose or rebuild:
- caches and temporary files;
- scratch space for big computations;
- buffers and queues that are also stored elsewhere;
- data **replicated** across several instances, such as a distributed database that keeps copies on other machines.

**What it is not for.** The only copy of anything: a single database's files, user uploads, logs you must keep. Those go on EBS or S3.

> Instance store is a disk inside the host: very fast and included in the price, but ephemeral. Data survives a reboot and is lost on stop, hibernate, termination or host failure. Use it for caches, scratch and replicated data; keep anything you need on EBS or S3.
