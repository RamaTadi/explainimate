**EBS** (Elastic Block Store) gives an EC2 instance a **volume**: a virtual disk that the instance formats and uses like a hard drive. The key fact is that the volume is **not inside the server**. It lives on AWS's storage servers and is reached over the network.

**Why care.** Almost every EC2 instance boots from an EBS volume, and "what happens to my data when..." questions all come back to where the disk lives.

**A disk with its own life.** Because the volume sits apart from the instance:
- It **keeps its data** when the instance stops.
- It can **survive termination**. The root volume (the one holding the operating system) is deleted on termination by default; extra volumes are kept by default.
- It can be **detached** and **attached to another instance**, data and all. Normally a volume is attached to one instance at a time.

```text
instance-1 --(network)--> vol-data (100 GB)    instance-1 terminated
instance-2 --(network)--> vol-data (100 GB)    same data, new server
```

**Copies, but in one Availability Zone.** AWS stores each volume on several devices inside **one Availability Zone** (AZ, one data-centre site in a region), so a single failed disk does not lose your data. The same fact is its limit:
- A volume can only attach to instances **in its own AZ**.
- If the whole AZ goes down, the volume is unavailable until it returns.

To move data to another AZ, or protect against an AZ failure, take a **snapshot**: a point-in-time backup that AWS stores across the region. You can create a new volume from it in any AZ.

**Size and speed.** You choose the size and pay for all of it, used or not; you can grow it later. You also choose a **volume type**, which sets how fast it is. That choice is its own topic.

**Instance store, the contrast.** Some instance types also have an **instance store**: a disk physically inside the host computer. It is very fast but loses its data when the instance stops or terminates. EBS is the disk that persists.

> An EBS volume is a network-attached virtual disk whose data outlives the instance: it can be detached and reattached elsewhere. It is copied within one AZ and attaches only to instances in that AZ; snapshots move or back it up.
