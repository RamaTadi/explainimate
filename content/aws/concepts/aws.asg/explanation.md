An **Auto Scaling group** (ASG) keeps the right number of identical EC2 instances running for you. It adds instances when traffic rises, removes them when it falls, and replaces any that break.

**The recipe: a launch template.** The group needs to know how to build one instance. A **launch template** says:

```text
image:          web-v7 AMI (app already installed)
instance type:  t3.small
security group: web
user data:      script that starts the app at boot
```

Every instance the group launches is a copy built from this recipe, so they are interchangeable.

**The three numbers.** You give the group a **minimum**, a **maximum** and a **desired capacity**, the number it should run right now. For example `min 2 · desired 2 · max 6`. The group's whole job is to make the real count of healthy instances equal the desired count, never going below the minimum or above the maximum.

**What it does.**
- **Traffic spike.** A scaling policy raises desired from 2 to 4. The group launches two new instances from the template. If it is attached to a load balancer's target group, the new instances are registered and start receiving traffic.
- **Quiet period.** Desired drops back to 2. The group terminates two instances, and you stop paying for them.
- **Failure.** An instance fails its health check. The healthy count is now below desired, so the group terminates it and launches a replacement. Nobody gets paged to rebuild a server.

**Spread across zones.** You list several Availability Zones, separate data centres in a region, and the group balances instances across them. Losing one zone then leaves instances running in the others.

**What it needs from you.** Because instances are created and destroyed freely, they must be **disposable**: no important data kept only on one instance. User data, uploads and sessions belong in a database, S3 or a shared cache.

How the desired number is chosen is the job of scaling policies, covered next.

> An Auto Scaling group keeps a desired number of identical instances, between a min and a max, built from a launch template and spread across AZs. It launches instances when demand rises, terminates them when it falls, and replaces unhealthy ones.
