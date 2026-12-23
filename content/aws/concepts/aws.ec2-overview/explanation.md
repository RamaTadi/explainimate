**EC2** (Elastic Compute Cloud) is the AWS service that **rents you virtual servers**. Each one is called an **instance**. You ask for one, it boots in a minute or two, you pay while it runs, and you can delete it when you are done. No buying hardware, no waiting weeks.

**What a virtual server is.** AWS data centres are full of large physical machines. A layer of software called a **hypervisor** splits each machine into several isolated **virtual machines**. Each behaves like a computer of its own, with its own operating system, and cannot see its neighbours.

**What you choose when you launch.**

- An **image** (an AMI, Amazon Machine Image): the template for the disk, such as "Linux with nothing installed".
- An **instance type**: the size, meaning how many virtual CPUs and how much memory.
- **Where**: a Region and an **Availability Zone** (AZ), one of the separate data-centre groups inside a Region.
- A **security group**: a firewall saying which network traffic may reach it.
- Usually a **key pair**, used to log in securely.

```python
ec2 = boto3.client("ec2")
ec2.run_instances(ImageId="ami-...", InstanceType="t3.micro",
                  MinCount=1, MaxCount=1)
```

**Then it is just a server.** It gets an IP address; you log in, install software and run your app.

**IaaS, not PaaS.** EC2 is **IaaS** (infrastructure as a service). AWS manages the buildings, hardware, network and hypervisor. **You** manage everything from the operating system up: security patches, installed software, your app, scaling and backups. With **PaaS** (platform as a service), the provider would also run the operating system and runtime, and you would only bring code. EC2 gives the most control and the most chores.

**One instance lives in one AZ.** If that zone has an outage, the instance goes down with it. Reliable designs run several instances in different AZs, with a load balancer spreading traffic between them.

> EC2 rents virtual servers (instances) carved from AWS hardware. You pick an image, a size and an Availability Zone, and pay while it runs. It is IaaS: AWS runs the hardware, you manage the OS and everything above it.
