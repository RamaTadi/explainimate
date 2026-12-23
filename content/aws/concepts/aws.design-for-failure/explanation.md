**Designing for failure** means you assume every part of your system will break at some point, and you build so that users don't notice when it does.

Why care: at cloud scale, some server, disk or network link is always failing. An interviewer asking "what does *everything fails* mean?" wants to hear how your design survives that, not a promise that it won't happen.

A small example. A website runs on one server with one database:

```
user → server → database      (server dies → site down)
```

The server is a **single point of failure**: the one part whose loss takes everything down. The redundant version:

```
user → load balancer → server in AZ-a  (dies → ignored)
                     → server in AZ-b  (keeps serving)
       database: primary in AZ-a, standby copy in AZ-b
```

An **Availability Zone** (AZ) is a separate data centre inside one AWS region, with its own power and network. A **load balancer** spreads requests over the servers behind it.

How the redundant design survives:

- **No single point of failure.** Run at least two copies of every part, spread across AZs.
- **Detect failure.** The load balancer sends each server a regular **health check** ("are you alive?"). A server that stops answering gets no more traffic.
- **Recover automatically.** **Auto Scaling** launches a replacement server. The database **fails over**: the standby copy becomes the new primary. No human needs to wake up.
- **Keep servers stateless.** Store sessions and files outside the server, so losing one loses no data.
- **Prove it.** Break things on purpose in tests, called **chaos engineering**, and check that users see no errors.

The trade-off is cost: you pay for copies that sit partly idle. You choose how much redundancy each part gets from how much its failure would hurt.

> "Everything fails" means any server, disk or AZ can vanish at any moment. I remove single points of failure by running copies across AZs, use health checks to detect failure, let AWS replace servers and fail over the database automatically, and test it by breaking parts on purpose.
