A **virtual machine** (VM) pretends to be a whole computer and runs a complete operating system inside it. A **container** is just a group of normal processes that the host's kernel fences off from everything else.

Why care: "VM vs container?" is asked in almost every backend and DevOps interview, and the answer explains why containers start in a moment while VMs boot.

Suppose you want to run two apps, A and B, isolated from each other on one physical server.

**With VMs**, a **hypervisor** runs on the hardware. It is software that splits one real machine into several virtual ones, each with virtual CPUs, memory, disks and network cards. Each VM boots its own **guest operating system**, including its own **kernel**, the core of the OS that runs in kernel mode. App A's system calls go to VM 1's kernel; app B's go to VM 2's kernel. The two share nothing but the hypervisor and hardware, so isolation is strong, and a VM can even run a different OS, such as Windows next to Linux. The cost: every VM carries a whole OS, using far more memory and disk, and starting one means booting that OS.

**With containers**, there is **one kernel**: the host's. Containers A and B are ordinary processes on it. The kernel gives each group a private view using **namespaces**: inside container A, `ps` lists only A's processes, the first one sees itself as process 1, and it has its own file system and network. **cgroups** (control groups) cap how much CPU and memory each group may use. A container **image** packages the app and its libraries, but no kernel.

So a container starts about as fast as a process and is small, and many fit on one server. The trade-off is the shared kernel. Every container must use the host kernel's OS, so Linux containers need a Linux kernel. And a kernel bug, or a process that escapes its namespaces, can reach every container on the host.

In practice, cloud providers often run containers inside VMs to get both.

> A VM virtualizes hardware: a hypervisor runs several full guest OSes, each with its own kernel, giving strong isolation at a high cost. A container virtualizes the OS: processes share the host kernel, isolated by namespaces and limited by cgroups, so they are light but share one kernel.
