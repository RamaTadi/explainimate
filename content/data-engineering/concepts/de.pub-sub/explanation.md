**Publish/subscribe**, or **pub/sub**, is a way to send one message to every program that is interested in it, without the sender knowing who they are.

Start with the problem. A shop places an order. The email service, the warehouse and the analytics team all need to hear about it. Without pub/sub, the shop calls each of them directly. The shop must know all three, wait for all three, and change its code every time a fourth team wants orders.

**With pub/sub, the shop just announces the order.**
- The **publisher** (the program that sends) writes the message to a **topic**: a named channel such as `orders`.
- Each **subscriber** (a program that registered interest in the topic) gets **its own copy** of every message published there.

```text
shop --publish--> [ orders ] --copy--> email
                             --copy--> warehouse
                             --copy--> analytics
```

Sending one message to many receivers like this is called **fan-out**.

**Why it helps.**
- **Loose coupling**: the publisher does not know or care who subscribes. A new fraud team subscribes to `orders` and starts receiving messages. The shop's code does not change.
- **Independence**: each subscriber reads at its own pace. If analytics is slow or down, the email service still gets its copy on time, and the shop is not held up.

**Compare it with a plain work queue**, also called point-to-point. There, each message goes to just **one** of the workers reading the queue, so the work is shared out. In pub/sub, every subscriber gets every message. Many systems combine the two. In Kafka, for example, each team is its own subscriber and gets all messages, while the copies inside one team are split across that team's workers.

**What to watch for.** A publisher no longer sees who reads its messages, so it cannot check that they were handled. Each subscriber must deal with its own failures, and the message format becomes a contract: change a field and you may break a subscriber you have never met.

> In pub/sub a publisher sends each message to a topic, and every subscriber of that topic gets its own copy. Publishers don't know their subscribers, so new consumers can be added without changing the producer, and a slow subscriber doesn't hold up the others.
