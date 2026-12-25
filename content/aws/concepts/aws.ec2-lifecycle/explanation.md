An EC2 instance is always in a **state**: running, stopped or terminated, with short in-between states (pending, stopping, shutting down) while it changes. The state decides what you pay for and, more importantly, **which data survives**.

**Why care.** "Stop vs terminate" is a classic first question, and getting it wrong in real life loses data.

**The pieces of an instance.**
- **Memory (RAM)**: the running programs and their in-memory data.
- **EBS root volume**: EBS (Elastic Block Store) is a network disk that holds the operating system and your files. It lives apart from the machine.
- **Instance store**: a disk physically inside the host computer, offered on some instance types.
- **Public IP**: the internet address AWS gave the instance at launch.

**Stop.** The instance shuts down but is kept, so you can start it again. You stop paying for compute but still pay for EBS storage.
- Kept: the EBS volumes and their data, and the private IP address.
- Lost: memory, all instance-store data, and the auto-assigned public IP.

Why? When you start it again, AWS usually places it on a **different host computer**. Anything that lived on the old host is gone, and you get a new public IP. (An Elastic IP, a fixed address you reserve, stays.)

**Reboot** is different: the instance stays on the same host, so everything survives.

**Hibernate** is a stop with one extra step. Before shutting down, the instance writes its memory to the EBS root volume. On start it reads it back, so programs continue exactly where they were, instead of booting fresh. It must be enabled at launch.

**Terminate.** The instance is deleted for good and cannot be started again. Its root EBS volume is **deleted by default**. Other volumes survive only if they are set to be kept. Termination protection, a setting that blocks terminate, guards important servers.

```text
running --stop--> stopped --start--> running   (new host, new public IP)
running --terminate--> terminated              (root volume deleted)
```

**Rule of thumb.** Keep anything you need on EBS, a snapshot or S3. Treat memory, instance store and the public IP as temporary.

> Stop keeps the instance and its EBS volumes but loses memory, instance-store data and the public IP, because it restarts on a new host. Hibernate also saves memory to EBS. Terminate deletes the instance and, by default, its root volume.
