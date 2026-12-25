Two services are **tightly coupled** when one calls the other directly and waits for the answer. The caller only works if the other service is up and fast at that exact moment. **Decoupling** means putting a message in between instead, so each side can work on its own schedule.

Why care: in a chain of direct calls, one slow or broken service makes every service in front of it fail too. "Tight vs loose coupling?" is a common first AWS architecture question.

**The example: an online shop.** Checkout calls the shipping service, which calls the warehouse system.

```text
Tightly coupled (direct calls, each one waits):
  checkout -> shipping -> warehouse
  warehouse down  =>  shipping fails  =>  checkout fails  =>  no sale

Loosely coupled (a queue in between):
  checkout -> queue: "ship order 42"   replies "order placed" at once
  shipping <- queue                    takes the message when it can
  warehouse down  =>  messages wait in the queue; checkout still works
```

**How it works.** A **message** is a small record of work to do, such as `{"order": 42}`. A **queue** is a service that stores messages until someone takes them. Checkout, the **producer**, only needs the queue to accept its message. Shipping, the **consumer**, pulls messages whenever it is healthy and has capacity.

**What you gain.**
- **Failure isolation.** A broken consumer no longer breaks the producer. Work waits instead of being lost.
- **Absorbing bursts.** A sudden spike of orders becomes a backlog that shipping drains steadily.
- **Independent scaling and deploys.** Each side can add servers or restart without the other noticing.

**What you pay.** The work happens later, so the producer cannot return its result right away. You must watch the **backlog**, the number of waiting messages. Messages may occasionally arrive twice, so consumers should handle repeats.

On AWS the building blocks are SQS (queues), SNS (topics that copy a message to many receivers), EventBridge (routing events by rules) and Kinesis (ordered streams). Later lessons cover each one.

> Tight coupling means a caller needs its callee up and fast right now, so failures cascade down the chain. Putting a queue between them decouples them: the producer records the work and moves on, the consumer catches up at its own pace, so outages and bursts stay contained.
