When your order ships, the shop sends a push notification and an email. Behind that is a **notification pipeline**: a chain of steps that turns an event ("order 77 shipped") into messages on the right channels, exactly once, even when providers fail.

**Asynchronous from the start.** The order service does not send anything itself. It publishes the event to a pub/sub topic and moves on. A notification service subscribes, so a slow email provider can never slow down checkout.

**The stages, in order:**

```text
event -> dedup -> preferences -> per-channel queues (by priority) -> workers -> providers
```

1. **Deduplicate.** Messaging systems deliver at least once, so the same event can arrive twice. The service builds a key from the event id and the user, `evt-77:bo`, and records it in a fast store with an expiry. If the key is already there, the duplicate is dropped. Bo gets one notification, not two.
2. **Apply preferences.** Users choose channels and limits: Bo allows push and email but not SMS, and wants no marketing at night. The service looks these up and only creates messages for allowed channels. A per-user rate limit stops one user from being flooded.
3. **Route by priority.** A login code must arrive in seconds; a promotion can wait. Each channel has a **high-priority** and a **low-priority** queue, and workers drain high first. A marketing blast to millions of users then never delays someone's login code.
4. **Send, with retries.** Channel workers render the message from a template and call the outside provider: a push service, an email service, an SMS gateway. Providers fail and time out, so a failed send is retried with **exponential backoff**: wait 1 second, then 2, then 4, so a struggling provider is not hammered. After a set number of attempts, the message goes to a **dead-letter queue**, a holding queue for failed work that engineers inspect, instead of retrying forever.

**Why queues between every stage?** Each stage can scale and fail on its own. If the email provider is down for ten minutes, email messages wait in their queue while push keeps flowing, and nothing is lost.

**What to watch.** Track sent, failed and dead-lettered counts per channel, and the delay from event to delivery.

> Publish events to a topic; a notification service deduplicates by event and user, applies preferences and rate limits, and routes messages to per-channel, per-priority queues. Workers call providers, retry with exponential backoff and move hopeless messages to a dead-letter queue.
