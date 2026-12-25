A **load balancer** is a single front door that receives every request and passes each one to one of several servers behind it. **Elastic Load Balancing (ELB)** is AWS's managed version.

Why care: "What does a load balancer do?" and "scale up vs scale out?" are among the first AWS interview questions.

**Two ways to handle more traffic.**

- **Scale up (vertical scaling)**: move your app to a **bigger** EC2 instance, with more CPU and memory. Simple, with no app changes. But changing the instance size means stopping and starting it (downtime), there is a largest size (a ceiling), and it is still **one** machine: if it fails, the site is down.
- **Scale out (horizontal scaling)**: run **more** instances of the same size and share the work between them. There is no practical ceiling, one failure only removes a share of capacity, and you can add or remove instances while running. It needs something to spread the requests: a load balancer.

**What ELB does.**

1. Users only ever see the load balancer's **DNS name**. The instances can come and go.
2. The load balancer runs in subnets in **at least two Availability Zones** and spreads requests across the registered instances, called **targets**, in all of them.
3. It sends regular **health checks** (test requests such as `GET /health`) to every target. A target that fails stops receiving traffic until it passes again.
4. It is **managed**: AWS runs and scales the load balancer itself.

**The catch: keep instances stateless.** If a user's login session lives in one instance's memory, the next request may land on another instance and the user appears logged out. Store shared state outside the instances, in a database or cache, so any instance can serve any request.

**Types, in one line.** The **Application Load Balancer** routes HTTP requests by path or host; the **Network Load Balancer** forwards raw TCP or UDP connections very fast; the **Gateway Load Balancer** sends traffic through security appliances.

Scale-out plus a load balancer is the base for **Auto Scaling groups**, which add and remove instances automatically.

> ELB is a managed load balancer with one DNS name that spreads requests across healthy targets in several AZs. It enables scaling out, which beats scaling up: no ceiling, no resize downtime and no single point of failure, as long as the instances are stateless.
