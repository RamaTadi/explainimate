Two helpers sit around almost every Kafka pipeline. **Kafka Connect** moves data between Kafka and other systems without custom code. A **Schema Registry** keeps track of the shape of the messages, so a bad change cannot break every consumer.

Why care: "How do rows get into Kafka?" and "Why use a schema registry?" are common follow-ups.

**Kafka Connect: configuration instead of code.** Copying rows from a database into a topic sounds simple, but hand-written code must handle batching, retries, restarts and remembering how far it got. Kafka Connect is a service that runs **connectors**, ready-made plugins for common systems:

- a **source connector** reads from a system, such as new rows in an `orders` table, and writes them to a topic;
- a **sink connector** reads a topic and writes to a system, such as a warehouse table or files in object storage.

You give a connector a configuration (which table, which topic, how to detect new rows), and Connect runs it. It stores its position, so after a restart it carries on where it stopped.

**Schema Registry: the shape of every message.** Messages are usually compact binary records, such as Avro, which cannot be read without their **schema**: the list of fields and types. Sending the full schema inside every message would waste space. Instead:

1. The producer registers its schema with the registry and gets a small **schema id**, say 1.
2. Every message carries that id in front of the data.
3. A consumer looks up id 1 in the registry, once, and decodes the data.

**The compatibility check.** Each topic has a compatibility rule, for example "new readers must be able to read old data". When a producer registers a new version, the registry checks it against the old ones:

- `orders` gains a `coupon` field with a default: compatible, stored as version 2.
- `amount` changes from a number to text: incompatible, rejected.

When the registry rejects the schema, the producer gets an error and cannot write those messages. The broken change is stopped at the door instead of crashing every consumer downstream.

> Kafka Connect runs ready-made source and sink connectors, configured rather than coded, that move data in and out of Kafka and resume after restarts. A Schema Registry stores versioned schemas, messages carry a schema id, and incompatible schema changes are rejected before they reach the topic.
