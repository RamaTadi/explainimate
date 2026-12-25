**SNS** (Simple Notification Service) is AWS's **publish/subscribe** (pub/sub) service. A publisher sends a message to a **topic**, a named channel. SNS then **pushes** a copy of that message to every **subscriber** of the topic at once. This is called **fan-out**: one message in, many copies out.

Why care: "What is SNS?" and "SQS vs SNS?" are among the most common AWS fresher questions.

**The example.** When an order is placed, the shop must email the customer, text the courier, update analytics and start shipping.

```text
Without SNS: order service calls 4 services; adding a 5th means changing its code
With SNS:    order service publishes once to the topic "order-placed"
             SNS pushes a copy to: email, SMS, analytics Lambda, shipping SQS queue
```

```python
sns.publish(TopicArn=topic_arn, Message='{"order": 42}')
```

**How it works.**
1. You create a topic and add subscriptions. A subscriber can be an SQS queue, a Lambda function, an HTTP or HTTPS endpoint, an email address, an SMS number or a mobile app.
2. The publisher sends one message and moves on. It does not know who is listening.
3. SNS delivers a copy to each subscriber in parallel. To add a new consumer, you add a subscription; the publisher's code does not change.
4. A **filter policy** on a subscription lets it receive only matching messages, for example only orders where `country` is `"DE"`.

**SNS pushes; it does not store.** SNS has no inbox for subscribers to read later. If an HTTP endpoint is down, SNS retries for a while, then the message is dropped unless you attached a dead-letter queue to that subscription. That is why important consumers usually subscribe an **SQS queue** to the topic: the queue holds the copy until the consumer is ready.

**SQS vs SNS in one line.** SQS is a queue: messages wait until **one** consumer pulls and deletes them. SNS is a topic: each message is pushed to **all** subscribers right away and is not kept.

> SNS is a pub/sub service: a publisher sends one message to a topic, and SNS pushes a copy to every subscriber, such as SQS, Lambda, HTTP, email or SMS. SQS stores messages for one consumer to pull; SNS broadcasts to many and does not store them.
