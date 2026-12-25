To log in to an EC2 instance you need **an address** and **a key**. The key part is simple; the address part surprises people, because the default public address changes.

**Why care.** "I stopped my server overnight and now SSH times out" is one of the first things every AWS beginner hits, and "public IP vs Elastic IP" is a classic question.

**Logging in with SSH.** SSH (Secure Shell) opens a command line on a remote machine. You need:
- the instance's **public IP**, its address on the internet;
- the **private key** file from the key pair you chose at launch, which proves who you are;
- a **security group** rule (the instance's firewall) that allows port 22, the SSH port, from your address.

```bash
ssh -i my-key.pem ec2-user@3.8.14.2
```

**Two kinds of address.**
- The **private IP** (such as `10.0.1.25`) is used inside your AWS network. It stays the same for the instance's whole life.
- The **public IP** is given automatically at launch. It is **released when the instance stops**, and a **different** one is given when it starts. A reboot keeps it.

So after a stop and start, the saved command points at an address that is no longer yours.

**Elastic IP: an address that stays.** An Elastic IP is a fixed public address that you reserve in your account and attach to an instance.
- It **survives stop and start**.
- You can **move** it to another instance in seconds. If the server dies, attach the address to a standby and clients keep using the same address.

**When to use one.** When something outside must reach a fixed address, for example a partner who allows only your IP through their firewall. Public addresses cost money while you hold them, so release Elastic IPs you no longer use. For a fleet of servers, put a load balancer or a DNS name (a human-readable name that points to an address) in front instead of pinning each server to an address.

> You SSH in with the private key and the instance's public IP, with port 22 open. The auto-assigned public IP changes on stop and start; the private IP doesn't. An Elastic IP is a reserved public address that stays and can be moved to another instance.
