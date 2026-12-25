You want to run three apps on one physical machine without them interfering. There are two ways to do it.

**Virtual machine (VM).** A **hypervisor**, software that splits one physical machine into several pretend machines, gives each VM its own virtual CPU, memory and disk. Each VM boots a **complete operating system** (the guest OS), then your app runs inside it. An EC2 instance is a VM.

**Container.** Every operating system has a **kernel**: its core, which manages CPU, memory, files and the network. Containers on a machine **share the host's kernel**. A container packages only your app plus the libraries and files it needs. The kernel gives each container its own private view of files, processes and network, and limits how much CPU and memory it may use, so containers stay apart without each carrying an OS.

```text
VMs                              Containers
app | app | app                  app  | app  | app
libs| libs| libs                 libs | libs | libs
OS  | OS  | OS                   container runtime
hypervisor                       host OS (one shared kernel)
hardware                         hardware
```

**Image vs container.** A **container image** is a read-only package of the app and its files, usually built with Docker from a recipe file. A **container** is a running copy of an image. One image can start many identical containers, which fixes "it works on my machine": the image carries its environment with it.

**The trade-offs.**
- **Size and speed.** No OS to boot, so a container starts in about a second; a VM boots an OS and takes much longer.
- **Density.** Without an OS each, many more containers fit on one machine.
- **Isolation.** VMs are separated by the hypervisor, a strong boundary. Containers share one kernel, so a flaw in that kernel could let one container affect others. For untrusted code from different customers, a VM boundary is safer.
- **Same kernel type.** Linux containers need a Linux kernel underneath.

**On AWS** the two combine: containers usually run **on** EC2 VMs (with ECS or EKS managing them) or on Fargate, where AWS gives each task its own small VM so you never see the machine.

> A VM virtualises the hardware and runs a full guest OS; a container virtualises the OS and shares the host kernel, packaging just the app and its libraries. Containers are lighter, start in about a second and pack densely; VMs isolate more strongly.
