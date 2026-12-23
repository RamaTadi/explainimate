Running one container by hand is easy. Running thirty, restarting the ones that crash, spreading them over servers and updating them without downtime is not. A **container orchestrator** does that work. **Amazon ECS** (Elastic Container Service) is AWS's own.

ECS has four words to learn, from blueprint to running system:

**1. Image in ECR.** Your app is packaged as a container image and stored in ECR, AWS's private image registry.

**2. Task definition: the blueprint.** A JSON document that says how to run the image: which image, how much CPU and memory, which port it listens on, environment variables, and which IAM role it gets. Each change creates a new numbered **revision**, such as `orders:7`.

**3. Task: one running copy.** A task is one instance of a task definition: one or more containers started together. It runs inside a **cluster**, a named group of capacity: EC2 servers you manage, or Fargate, where AWS supplies the capacity.

**4. Service: keeps N tasks alive.** A service says "always run 3 tasks of `orders:7`". It watches them: if one crashes or its server dies, it starts a replacement. It registers tasks with a load balancer so traffic reaches only healthy ones. To deploy a new version you point the service at a new revision, and it replaces tasks a few at a time (a **rolling update**).

**Task vs service** is a favourite question. Use a **standalone task** for work that finishes, such as a nightly batch job: it runs and exits. Use a **service** for anything that must stay up, such as a web API.

**Two IAM roles, often confused.**
- The **task execution role** is used by ECS itself: to pull the image from ECR and send logs.
- The **task role** is used by **your code** inside the container, for example to read from S3. Give it only what the app needs.

Neither role means putting access keys in the container; the containers receive temporary credentials automatically.

```text
ECR image -> task definition (rev 7) -> service (desired 3) -> 3 tasks in a cluster
```

> ECS is AWS's container orchestrator. A task definition is the blueprint, a task is one running copy in a cluster, and a service keeps N tasks running, replaces failures, rolls out new revisions and plugs into a load balancer. Images come from ECR.
