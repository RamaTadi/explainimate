With ECS on EC2, containers need servers before they can run: you choose instance types, start enough of them, patch their operating system, and pay for them even when half their space is empty. **AWS Fargate** removes that layer. It is **serverless compute for containers**: "serverless" means there are still servers, but AWS runs them and you never see them.

**How it works.** In the task definition you state how much **CPU** and **memory** one task needs, for example half a virtual CPU and 1 GB. When ECS starts the task, AWS finds capacity of that size, pulls your image from ECR and runs it. There is no EC2 instance in your account to log in to, patch or scale.

```json
{ "requiresCompatibilities": ["FARGATE"], "cpu": "512", "memory": "1024",
  "networkMode": "awsvpc" }
```

(Here `512` CPU units means half a virtual CPU, and memory is in MB.)

**Isolation and networking.** Each task runs in its own isolated environment; it does not share a kernel with other customers' tasks. Each task also gets its **own network interface** with a private IP address and its own security group (a firewall attached to it), so you can control traffic per task.

**How you pay.** You are billed per second for the CPU and memory the task **requests**, from when it starts pulling its image until it stops. Usage does not matter: a task that asks for 2 CPUs and uses 10% of them is billed for 2. Right-sizing tasks is the main cost lever. A long-running service is billed all day, even when idle.

**Trade-offs.**
- **Less control:** no access to the host, so no agents installed on every server and no special hardware choices.
- **Start-up:** every task pulls its image fresh, so it starts slower than a container on an already-running server.
- **Price:** per unit of compute it usually costs more than EC2 instances you keep busy. **Fargate Spot** is cheaper but tasks can be stopped when AWS needs the capacity back.

> Fargate runs ECS tasks or EKS pods without servers you manage: you set CPU and memory per task, AWS supplies isolated capacity, and you pay per second for what the task requests. You trade host control, some start-up speed and unit price for no patching or cluster scaling.
