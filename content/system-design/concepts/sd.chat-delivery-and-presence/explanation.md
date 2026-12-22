A chat app must get a message from Ana's phone to Bo's phone in about a second, show Ana whether it was **sent, delivered and read**, keep messages in order, and show who is **online**.

**Open connections.** Each online phone keeps a **WebSocket** open: a two-way connection that stays open, so the server can push a message the moment it arrives. Phones connect to many **connection servers**, so a small **registry** records which server holds each user: `bo -> server B`.

**The journey of one message.**

```text
1. Ana's phone -> server A -> chat service: store "hi" as seq 41   -> Ana sees  ✓  (sent)
2. chat service looks up bo -> server B -> push to Bo's phone
3. Bo's phone acknowledges                                          -> Ana sees ✓✓ (delivered)
4. Bo opens the chat, his phone sends a read receipt                -> Ana sees "read"
```

The message is **stored before anything else**, so "sent" means it can no longer be lost even if Bo's phone is off. Each state is just a small acknowledgement message travelling back to Ana.

**Ordering.** Phones' clocks disagree, so the chat service gives every message a **sequence number** per conversation (41, 42, 43...). Phones display messages sorted by that number, never by their own clock.

**Offline users.** If Bo is offline, the registry has no entry for him. The message is still stored, and a push notification (the phone's system alert) tells Bo something arrived. When Bo's app reconnects, it asks "give me everything after 41", the last number it has, and catches up in order. No message depends on Bo being online when it was sent.

**Presence.** "Online" cannot rely on a goodbye message, because phones lose signal without saying anything. Instead each connected phone sends a tiny **heartbeat** every 30 seconds (illustrative). The presence service stores `bo: online` with an expiry. Each heartbeat renews it; if heartbeats stop, the entry expires and Bo shows as offline with a "last seen" time. Presence changes are pushed only to people currently looking at Bo, to avoid flooding everyone's phones.

> Each online phone holds a WebSocket to a connection server, and a registry maps users to servers. Messages are stored with a per-chat sequence number (sent), pushed to the recipient (delivered), then acknowledged on open (read). Offline users sync from their last sequence number; presence comes from expiring heartbeats.
