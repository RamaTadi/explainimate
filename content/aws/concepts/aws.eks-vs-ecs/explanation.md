An **orchestrator** is the software that starts your containers, keeps the right number running and replaces any that die. AWS offers two. **ECS** (Elastic Container Service) is AWS's own design. **EKS** (Elastic Kubernetes Service) runs **Kubernetes**, the open-source orchestrator used on every cloud, with AWS operating its control plane: the "brain" that stores what should run and makes it so.

Why care: "ECS or EKS?" is one of the most common AWS container questions. The answer is about people and portability.

**The same app, described twice.** Say you want three copies of the image `shop-api:1.4` listening on port 8080.

In ECS you write a **task definition** (image, CPU, memory, port) and create a **service** with `desiredCount: 3`. ECS runs three **tasks**.

In Kubernetes you write a **Deployment** with `replicas: 3` and a **pod template** (image, resources, port). Kubernetes runs three **pods**. A Kubernetes **Service** object gives them one stable address.

| idea | ECS | Kubernetes on EKS |
|---|---|---|
| recipe for one copy | task definition | pod template |
| one running copy | task | pod |
| keep N running | service | Deployment |
| tool you use | AWS console, CLI, SDK | `kubectl`, Helm |

The core ideas match one-to-one. What differs is who designed the API and where it works.

**ECS: simpler, AWS-only.** It plugs straight into AWS (IAM roles per task, load balancers, CloudWatch logs). Its control plane costs nothing extra. But your setup only works on AWS.

**EKS: portable, more to run.** The same YAML files work on any Kubernetes cluster, on another cloud or in your own data centre. You get a huge ecosystem of tools. You also pay an hourly fee per cluster and take on Kubernetes upgrades, add-ons and its learning curve.

**Both run on the same compute.** Tasks or pods can run on EC2 instances you manage or on **Fargate**, where AWS supplies the machines. That is a separate choice.

**Rule of thumb.** A small team, all-in on AWS: ECS. A team that already knows Kubernetes, runs several clouds, or needs its ecosystem: EKS.

> ECS is AWS's own, simpler orchestrator: task definitions and services, AWS-only. EKS is managed Kubernetes: pods and deployments, portable and rich in tools, but more to learn and operate. Pick ECS for a small AWS-only team, EKS when Kubernetes skills or portability matter.
