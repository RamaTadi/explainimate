Cutting pipeline cost means paying only for the storage and compute the work really needs. A **cluster** is the group of machines that runs your jobs; **compute** is what you pay while it is on.

Why care: "How would you cut pipeline cost?" is a common senior question. A good answer measures first, then names levers and their risks.

**An illustrative monthly bill.**

| line | why | cost |
|---|---|---|
| compute | cluster on 24 hours, $10 an hour | $7,200 |
| storage | 200 TB, all in the fast tier, $20 per TB | $4,000 |
| total | | **$11,200** |

**Step 0: measure.** Split the bill by line and tag each resource with its pipeline. Then fix the biggest line first.

**Lever 1: storage tiers.** Cloud storage offers a fast **hot tier** and a cheaper **cold tier** that is slower to read and charges per read. Here 160 TB is older than 90 days and rarely read. Moving it to cold storage at $4 per TB brings storage to $1,440.

**Lever 2: lifecycle rules.** A **lifecycle rule** is a setting on the storage that moves or deletes data by age, automatically:

```text
after 90 days   -> move to cold tier
after 365 days  -> delete
```

Data older than a year is deleted once it passes the **retention period**, the time the business agreed to keep it. Storage drops to $1,200.

**Lever 3: right-size compute.** The jobs run 4 hours a day, but the cluster stays on for 24. Stopping it when idle cuts compute to $1,200. Its machines are also only a quarter busy, so half the size still finishes on time: $600.

The bill falls from $11,200 to **$1,800**.

**Check every trade-off.** Cold reads are slow and cost per read, so keep data that dashboards use hot. Deletion is permanent, so agree retention with the data owners first. A smaller cluster must still meet the deadline, so watch run times after the change. Finally, set a budget alert so the next jump is spotted early.

> I break the bill down and attack the biggest line: stop idle clusters and right-size them, tier cold data, and use lifecycle rules to move and expire it. I check each trade-off: read speed, retention, deadlines.
