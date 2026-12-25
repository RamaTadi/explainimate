Storage comes in two main kinds, and **RAID** is how several disks are combined so one failure does not lose your data.

Why care: "HDD vs SSD?" and "RAID 0 vs 1 vs 5?" are common interview questions, and "is RAID a backup?" is a classic trap.

**HDD vs SSD.** A hard disk drive (**HDD**) stores data on spinning magnetic platters, read by a head on a moving arm. Reading scattered data means waiting for the arm to move and the platter to spin, so random access is slow. It is cheap per gigabyte. A solid-state drive (**SSD**) stores data in flash memory chips with no moving parts. Any block can be reached almost instantly, so it is far faster, especially for random reads. It costs more per gigabyte, and its cells wear out after very many writes.

**RAID** (redundant array of independent disks) makes several disks act as one. The file's data is split into **blocks**: A1, A2, A3, A4.

- **RAID 0, striping**: blocks alternate across disks, A1 and A3 on disk 1, A2 and A4 on disk 2. Both disks work at once, so it is fast and you keep all the space. But if one disk dies, part of every file is gone: **everything is lost**.
- **RAID 1, mirroring**: every block is written to two disks. One can die and the other still has everything. The cost is half your space.
- **RAID 5, striping with parity**: across three or more disks, each row stores data blocks plus one **parity** block. Parity is computed with **XOR** (exclusive or: 1 where two bits differ). XOR can be undone, so any one missing block can be rebuilt from the others.

A tiny RAID 5 example, with illustrative bits:

```text
A1 = 0101
A2 = 0011
P  = A1 XOR A2 = 0110
disk with A2 dies  ->  A2 = A1 XOR P = 0011
```

RAID 5 survives one failed disk and costs only one disk's worth of space. A second failure before the rebuild finishes loses data.

**RAID is not a backup.** It protects against a disk dying. If you delete a file, or ransomware encrypts it, RAID copies that change to every disk. You still need separate backups.

> HDDs use spinning platters and a moving head; SSDs use flash and are much faster. RAID 0 stripes for speed with no safety, RAID 1 mirrors, RAID 5 adds parity to survive one disk. RAID is not a backup.
