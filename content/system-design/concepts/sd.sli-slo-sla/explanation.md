Three related terms describe how reliable a service should be. An **SLI** is what you *measure*, an **SLO** is the *target* you set for it, and an **SLA** is the *promise* you make to customers. The gap between perfect and the target is the **error budget**.

**Why care:** "SLA vs SLO vs SLI?" is a standard question, and the error budget is how teams decide between shipping fast and staying stable.

**SLI: service level indicator.** A measurement of what users experience, written as good events divided by all events:

```
SLI = checkout requests that succeed in under 300 ms / all checkout requests
    = 9,995,800 / 10,000,000 = 99.958%   (last month)
```

**SLO: service level objective.** The internal target for that SLI over a time window, for example **99.9% over 30 days**. The team watches it and alerts on it.

**SLA: service level agreement.** A promise in a contract with customers, with consequences such as refunds or credits if it is broken. It is set **looser** than the SLO, say 99.5%, so the team reacts long before the contract is in danger.

**The error budget.** If the target is 99.9%, then 0.1% of requests are *allowed* to fail. That allowance is the error budget:

```
budget = 100% - 99.9% = 0.1%
       = 10,000 failed requests out of 10 million a month
       = about 43 minutes of full downtime in 30 days
```

Incidents, bad deploys and slow dependencies all spend it. The team tracks how much is left:

- **Budget left:** ship features, run experiments, take reasonable risks.
- **Budget gone:** freeze risky releases and spend time on reliability until it recovers.

So nobody has to argue "are we stable enough to ship?". The number answers it. Aiming for 100% is a mistake too: it would mean never changing anything.

(All numbers are illustrative.)

> An SLI is a measured ratio of good events, an SLO is the internal target for it, and an SLA is a looser contractual promise with penalties. The error budget is 100% minus the SLO; while it lasts you ship, when it is spent you fix reliability.
