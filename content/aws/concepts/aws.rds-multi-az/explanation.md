An RDS database normally runs on one instance in one **Availability Zone** (AZ), one data centre group. If that instance breaks, or the whole AZ loses power, the database is down until someone restores it. **Multi-AZ** removes that single point of failure.

**What it is.** With Multi-AZ turned on, RDS runs a second instance, the **standby**, in a different AZ. The one your app uses is the **primary**.

**Synchronous copying.** Every write goes to the primary, which sends it to the standby and waits. Only when the standby has stored it does the database tell your app "committed". This is **synchronous replication**: the two copies are always identical, at the price of slightly slower writes, because each commit waits for a round trip to another AZ.

```text
app: INSERT order 42
primary  -> stores it, sends to standby
standby  -> stores it, replies "ok"
primary  -> tells the app "committed"
```

**Failover.** Your app connects through an **endpoint**, a hostname that DNS (the internet's name-to-address system) turns into the primary's IP address. If the primary fails, RDS detects it, promotes the standby to be the new primary, and changes the DNS record so the same endpoint name now points at it. This usually takes a minute or two. Your app sees its connections drop, reconnects to the same name, and carries on. No committed write is lost, because the standby already had every one. RDS then builds a fresh standby.

The same trick shortens maintenance: RDS patches the standby first, fails over to it, then patches the old primary.

**What it is not.**
- **Not for read scaling.** The standby serves no queries; it only waits. To spread reads, use read replicas.
- **Not instant.** Expect a short outage; apps must retry and reconnect rather than hold one connection forever.
- **Not free.** You pay for the second instance, roughly double.

> Multi-AZ keeps a synchronous standby in another AZ. If the primary fails, RDS promotes the standby and flips the endpoint's DNS to it in a minute or two, with no committed data lost. It is for availability, not for read scaling.
