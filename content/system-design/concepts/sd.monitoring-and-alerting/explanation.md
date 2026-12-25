**Monitoring** means watching a few key numbers about your service, all the time, on a dashboard. **Alerting** means a rule that tells a person when one of those numbers goes bad, so they can act before users give up.

**Why care:** "what would you monitor on a web service?" and "what makes a good alert?" are common questions. Interviewers want a short list of signals and a sense of judgment about noise.

**What to watch: the four golden signals.**

- **Latency:** how long requests take, usually as p95 (the time 95% of requests beat).
- **Traffic:** how many requests arrive per second.
- **Errors:** the share of requests that fail.
- **Saturation:** how full the busiest resource is, such as CPU, memory or a queue.

**An alert rule** has a metric, a threshold and a duration:

```
alert: CheckoutErrors
if:    error_rate > 2%
for:   5 minutes
then:  page the on-call engineer, link the runbook
```

The **duration** matters. A one-minute spike to 4% that fixes itself does not fire. A rise that stays above 2% for five minutes does. Without it, every blip wakes someone up.

**What makes a good alert:**

- It fires on a **symptom users feel**, such as errors or slow responses, not on a cause that may be harmless.
- It is **actionable**: someone can and must do something now.
- It links to a **runbook**, a short page of first steps.
- It has the right **severity**: page a person only when users are hurt now; open a ticket for things that can wait, such as a disk filling up over weeks.

**The noisy alert to avoid.** "CPU above 80%" pages at 3 a.m., while users notice nothing. After a few of those, people mute the pager or stop reading it. This is **alert fatigue**, and it is how real outages get missed. A good habit: if nobody acted on an alert last month, delete it or turn it into a ticket.

(All numbers are illustrative.)

> Monitor latency, traffic, errors and saturation on a dashboard. Alert on symptoms users feel, with a threshold plus a duration so brief spikes don't fire. Every page must be actionable and have a runbook; noisy alerts cause fatigue.
