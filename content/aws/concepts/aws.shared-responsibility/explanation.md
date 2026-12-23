The **shared responsibility model** says who keeps what safe in the cloud. AWS secures **the cloud itself**; you secure **what you put in it**.

Why care: "who secures what?" is a standard first-round question, and most real cloud breaches happen on the customer's side of the line.

**The split.** Picture the stack of layers under any app, from the bottom up: buildings and hardware, virtualization (splitting machines into virtual servers), the operating system, the database or language software, your network rules (which traffic may reach your servers), your code, your access rules (who may use what), and your data.

- **AWS's side, "security of the cloud":** guarding the buildings, the physical machines, the network cables and the virtualization layer. You cannot touch these, so you cannot be responsible for them.
- **Your side, "security in the cloud":** everything you configure: your data, who can access it, your network rules, and any software you install and run yourself.

**The line moves with the service.**

| Service | AWS also handles | Still yours |
|---|---|---|
| EC2 (a virtual server) | only hardware and virtualization | operating system patches, installed software, network rules, data, access |
| RDS (managed database) | operating system and database software patches | network rules, database users, data, access |
| Lambda (run code without servers) | operating system and language runtime | your code, its permissions, data |

So "is patching RDS my job?" No: AWS applies the patches; you choose the weekly maintenance window when they happen. On EC2, the same operating-system patch is your job.

**What never moves.** Your data, who has access to it, and your settings are always on your side. If you make an S3 bucket (a folder of files in AWS's storage service) public by mistake and it leaks, AWS did nothing wrong: the storage was secure, the setting was yours.

**Rule of thumb.** The more managed the service, the more AWS takes off your list, but it never takes your data or your access rules.

> AWS is responsible for security of the cloud: facilities, hardware, network and virtualization. I am responsible for security in the cloud: my data, IAM access, network rules and configuration. The line moves by service: I patch the OS on EC2, AWS patches it on RDS and Lambda.
