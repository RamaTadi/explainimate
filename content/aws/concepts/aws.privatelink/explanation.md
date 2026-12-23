Suppose your team runs a payments API in its own VPC, and other teams or customers need to call it from their VPCs, privately. **VPC peering** would join the two whole networks, which exposes far more than one API, and it is impossible when both VPCs use the same address range, such as `10.0.0.0/16`. **PrivateLink** solves this by exposing **one service**, not a network.

**The provider side.** You put the service behind a **Network Load Balancer** (NLB), a load balancer that forwards raw network connections. Then you publish it as an **endpoint service** and choose which AWS accounts may connect. You can require that you accept each new consumer.

**The consumer side.** The consumer creates an **interface endpoint** for your endpoint service, the same kind they would use for an AWS service. AWS places an ENI (elastic network interface: a virtual network card) in the consumer's own subnet, with a private IP from the consumer's own range, such as `10.0.5.20`.

```text
consumer app -> 10.0.5.20 (ENI in consumer VPC)
             -> AWS private network -> NLB -> payments API (provider VPC)
```

**Why it works so well.**
- **Overlapping ranges are fine.** The consumer only ever talks to an address inside its own VPC, so the two VPCs never need routes to each other.
- **One service, one direction.** Consumers can open connections to that one service. They cannot reach the provider's other servers, and the provider cannot open connections into consumer VPCs.
- **Scales to many consumers.** Hundreds of VPCs, in any account, can each create their own endpoint to the same service.

This is how SaaS companies offer "private connectivity" to customers. AWS's own interface endpoints, for services such as SQS, are built the same way.

**Trade-offs.** It carries traffic initiated by the consumer only, so two-way chatty traffic between whole networks fits peering or a Transit Gateway better. Interface endpoints cost per hour per AZ and per GB, and the provider must run an NLB.

> PrivateLink exposes a single service from a provider VPC through a Network Load Balancer. Consumers create an interface endpoint, a private IP in their own subnet, so traffic stays on AWS, flows one way to that service only, and overlapping CIDRs don't matter.
