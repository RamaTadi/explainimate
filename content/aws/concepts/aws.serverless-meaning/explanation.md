**Serverless** means the servers still exist, but they are **not your concern**. The cloud provider buys, runs, patches and scales them. You hand over only your code or your data.

**Why care:** "What does serverless mean?" is a common first-round question, and "there are no servers" is the wrong answer.

**Compare the two ways to run an app.**
- **On a server you rent** (such as an EC2 instance), you pick the machine size, install and patch the operating system, install the runtime (for example Python), and decide how many machines to run for peak traffic.
- **Serverless** (such as AWS Lambda), you upload your function. Everything below it, the machines, the operating system, the runtime and the scaling, is AWS's job.

**Three signs a service is serverless.**
1. **Nothing to provision**: no instance to choose, start or patch.
2. **Scales automatically** with traffic, often down to **zero** when idle.
3. **Pay for use**: per request, per second of run time, per gigabyte stored, not for idle machines.

**Examples on AWS.** Lambda runs functions, S3 stores files, DynamoDB is a database, SQS is a queue, API Gateway receives HTTP requests, and Fargate runs containers without servers to manage. You can build a whole app from these without managing a single machine.

**What you give up.**
- **Control**: you cannot pick the hardware or tune the operating system.
- **Limits**: for example, a Lambda call runs at most 15 minutes.
- **Cold starts**: new capacity takes a moment to start.
- **Cost at steady heavy load**: paying per request can cost more than one busy server.
- **Lock-in**: code becomes tied to one provider's services.

So serverless suits spiky, event-driven or small workloads and small teams. Steady, heavy, long-running work may be cheaper on servers you manage.

> Serverless doesn't mean no servers; it means the provider runs them out of your view. You don't provision or patch anything, capacity scales automatically (often to zero), and you pay per use, trading away control and accepting limits.
