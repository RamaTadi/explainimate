"Why Kafka and not RabbitMQ?" The honest answer: they solve different problems, because one is a **queue** and the other is a **log**.

**RabbitMQ and SQS are message brokers.** A **broker** is a server that receives messages and passes them on. RabbitMQ is an open-source broker; SQS (Simple Queue Service) is a cloud provider's managed queue. Both work alike:
- A message goes into a queue. In RabbitMQ, an **exchange** (a routing step) can first decide which queue or queues get it, based on rules such as "payments go to queue A".
- The broker hands each message to **one** worker. The worker sends an **ack** (acknowledgement, "done") and the message is **deleted**.
- If the worker crashes without acking, the message is given to another worker.

**Kafka is a log.** Producers append events to partitions, where they stay for a **retention** period, such as 7 days, whether read or not. Consumers **pull** events and track only a position number, the **offset**. Different consumer groups each read everything.

**What that changes.**
- **Replay**: Kafka can re-read last week's events after a bug fix. A broker has already deleted them.
- **Many readers**: in Kafka, ten teams can read one stream without extra copies. With a broker, each team needs its own queue holding its own copy.
- **Per-message handling**: a broker can retry, delay or route single messages, and a stuck message does not block the next one for another worker. In Kafka, a consumer moves through a partition in order, so one slow event holds up the ones behind it in that partition.
- **Ordering**: Kafka keeps order within a partition. A broker queue with several workers processes messages in parallel, so finishing order is not guaranteed.
- **Volume**: Kafka is built for very high, steady event streams; brokers for task traffic with richer per-message features.

**How to choose.**
- Pick a broker (RabbitMQ, SQS) for **task queues**: send this email, resize this image, each job done once by one worker.
- Pick Kafka for **event streams**: clicks, orders, database changes, read by several systems, kept for replay, at high volume.

Many companies run both.

> RabbitMQ and SQS route each message to a queue, give it to one worker and delete it on ack: good for task queues. Kafka keeps an ordered, replayable log that many consumer groups read by offset: good for high-volume event streams.
