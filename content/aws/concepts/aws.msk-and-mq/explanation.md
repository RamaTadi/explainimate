AWS offers two managed **streams** (ordered, replayable logs of records) and one managed **message broker**. Knowing which is which is the whole skill.

Why care: "Kinesis vs managed Kafka (MSK)?" is a common mid-level question, and Amazon MQ shows up as the "what about our old RabbitMQ app?" follow-up.

**Kinesis and MSK are the same idea.** Both store records in an append-only log, split by key so work can run in parallel:

| Kinesis Data Streams | Amazon MSK (Kafka) |
|---|---|
| stream | topic |
| shard | partition |
| partition key | message key |
| sequence number | offset |
| checkpoint (saved by the consumer library) | committed offset |

A record's key decides its shard or partition, so records with the same key stay **in order**. Reading does not delete anything: each consumer keeps its own position and can **replay** from an earlier one.

**Where they differ.**

- **API and portability.** Kinesis uses AWS's own API. **MSK** (Amazon Managed Streaming for Apache Kafka) runs real Apache Kafka, so existing Kafka producers, consumers and tools such as Kafka Connect work unchanged, and the code is not tied to AWS.
- **Operations.** Kinesis is fully managed: you pick on-demand mode or a shard count, nothing more. With provisioned MSK you still choose broker sizes, broker count and partitions, and tune Kafka settings; MSK Serverless removes most of that.
- **Integration.** Kinesis plugs straight into Lambda, Firehose and IAM permissions with little setup; MSK integrates too, but is more Kafka-shaped.

Rule of thumb: **new, AWS-native** streaming with the least work → **Kinesis**. **Existing Kafka** apps, skills or ecosystem, or a need to stay portable → **MSK**.

**Amazon MQ is not a stream.** It runs managed **ActiveMQ** or **RabbitMQ** brokers: classic queues and topics where a message is removed once consumed. Its point is **protocol compatibility**: older applications that speak standard messaging protocols (JMS, AMQP, MQTT, STOMP) can move to AWS without rewriting their messaging code. For new cloud-native apps, SQS and SNS are simpler and scale further.

> Kinesis and MSK are both partitioned, replayable logs: shard ↔ partition, sequence number ↔ offset. Choose Kinesis for AWS-native, low-ops streaming; MSK when you need Kafka's API, ecosystem or portability. Amazon MQ is managed ActiveMQ/RabbitMQ for lifting existing apps that use standard protocols; new apps use SQS/SNS.
