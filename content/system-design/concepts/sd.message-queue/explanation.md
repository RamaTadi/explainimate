A **message queue** is a buffer between two parts of a system. One side, the **producer**, adds messages to it. The other side, the **consumer**, takes them off and processes them at its own pace.

Why care: without one, a slow or broken service drags down every service that calls it. "What is a message queue and why use one?" is a standard fresher question.

**The example: a welcome email.** When a user signs up, the web app must send an email.

```text
Without a queue (synchronous):
  user -> web app -> email service      user waits for the email
  email service down                    signup fails too

With a queue (asynchronous):
  user -> web app -> queue: "email Ana"  answers "201 Created" at once
  email worker <- queue                  sends the email when it is ready
```

**How it works.**
1. The producer adds a message, a small record such as `{"to": "ana@example.com", "type": "welcome"}`, and moves on.
2. The queue stores messages in order. The oldest one sits at the front.
3. A consumer takes the message at the front and does the work.
4. When it finishes, the consumer sends an **acknowledgement (ack)**: "done, you can delete it". Only then does the queue remove the message. If the consumer crashes before acking, the message is handed out again.

**What you gain.**
- **Fast responses.** The user does not wait for slow work.
- **Surviving outages.** If the email worker is down, signups still succeed and their messages wait in the queue.
- **Absorbing bursts.** A spike of 1,000 signups becomes a backlog the worker drains steadily, instead of a flood that knocks it over.
- **Independence.** Producer and consumer can be deployed, scaled and restarted separately.

**What you pay.** The work happens later, so the producer cannot show its result right away. You run one more system and must watch the **backlog**, the number of messages waiting. A message may also be delivered more than once after a crash, so consumers should tolerate repeats.

**Typical uses:** sending emails and notifications, resizing uploaded images, generating reports, processing orders.

> A message queue sits between a producer and a consumer. The producer adds a message and moves on; the consumer processes and acknowledges it at its own pace. It gives fast responses, absorbs bursts and survives consumer outages, at the cost of the work happening later.
