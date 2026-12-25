A **deployment** replaces the old version of your app with a new one. On AWS the usual setup is a fleet of EC2 instances in an **Auto Scaling group** (ASG), behind an **Application Load Balancer** (ALB). The ALB sends requests to a **target group**: the list of instances it may use. A release is really a question of how you swap what sits behind the ALB.

Why care: "blue/green vs rolling?" is a standard question, and the follow-up is always "how do you roll back?"

**Rolling.** Replace instances a batch at a time. The ASG's *instance refresh*, or CodeDeploy in-place, takes one instance out, starts the new version, waits for the ALB's **health check** (a test request) to pass, then moves on. No extra servers are needed. But mid-release, old and new versions serve users together, so they must be compatible. Rolling back means rolling through the fleet again.

**Blue/green.** Keep the live fleet, **blue**, untouched. Launch a complete second fleet, **green**, with the new version in its own target group, and test it. Then switch the ALB's listener, its routing rule, from blue to green: all traffic moves at once. If green misbehaves, switch back. **Rollback takes seconds**. The cost is double capacity during the release. CodeDeploy automates this for EC2, ECS and Lambda.

**Canary.** Send a small share of real traffic to the new version first, say **5%**. An ALB can split traffic by weight between two target groups; CodeDeploy can shift traffic for ECS and Lambda in the same way. A **CloudWatch alarm** watches the canary's error rate. If it fires, CodeDeploy **rolls back automatically**: traffic returns to the old version and only a few users saw the bug. If it stays quiet, traffic shifts to 100%.

| | rolling | blue/green | canary |
|---|---|---|---|
| extra capacity | none | double | small |
| rollback | slow | instant switch | automatic, small blast |
| versions mixed | yes | no | yes, briefly |

The common production recipe: a pipeline deploys with canary or blue/green, and an alarm, not a person, decides to roll back.

> Rolling replaces instances in batches, cheap but mixed versions and slow rollback. Blue/green builds a new fleet and flips the ALB, instant rollback at double cost. Canary sends a small share first and a CloudWatch alarm triggers automatic rollback through CodeDeploy.
