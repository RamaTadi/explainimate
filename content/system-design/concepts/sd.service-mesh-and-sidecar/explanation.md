With many services, every service-to-service call needs the same protections: a **timeout**, **retries** for temporary errors, **encryption**, and **metrics** (how many calls, how many failed, how slow). Writing that code into every service, often in several languages, means many slightly different copies.

**A sidecar moves that work out of the service.** A **sidecar** is a small proxy, a program that forwards network traffic, deployed right next to each service instance, on the same machine. All of the service's incoming and outgoing traffic passes through it. The service just makes a plain call to `payments`; its sidecar does the rest.

```text
orders code -> orders sidecar  ==network==>  payments sidecar -> payments code
               timeout, retry,               decrypt, count,
               encrypt, count                pass to the service
```

**A service mesh is all the sidecars plus a control plane.**
- The sidecars together are the **data plane**: they carry the actual requests.
- The **control plane** is a central service that configures every sidecar. An operator sets "payments calls: 1-second timeout, 2 retries" once, and the control plane pushes that rule to every sidecar. No service is redeployed.

**What you get, the same way for every service:**
- **Retries and timeouts.** If payments returns a temporary error, the orders sidecar retries on its own; the orders code never sees the first failure.
- **Mutual TLS (mTLS).** TLS is the encryption behind HTTPS; *mutual* means both sides prove their identity with certificates. Sidecars encrypt every call, and the control plane issues and rotates the certificates.
- **Uniform metrics.** Every sidecar reports requests, errors and latency, so you can see every service's traffic in one consistent view.
- **Traffic control.** Rules like "send 5% of calls to the new version".

**What it costs.**
- **Extra hops.** Each call now passes through two more proxies, adding a little delay.
- **Resources.** One more process beside every instance, each using memory and CPU.
- **Complexity.** The mesh itself must be installed, upgraded and understood. When a call fails, you must ask: the service, or its sidecar?

**When it is worth it.** Dozens of services in several languages, with strict security needs, gain a lot. A handful of services in one language are often better served by a shared library.

> A sidecar is a proxy beside each service instance that handles its network traffic; a service mesh is those sidecars plus a control plane that configures them centrally. It gives uniform retries, timeouts, mTLS and metrics without code changes, at the cost of extra hops, resources and operational complexity.
