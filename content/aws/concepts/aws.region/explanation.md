An AWS **Region** is a separate geographic area of the world, such as Mumbai or Frankfurt, where AWS runs its own cluster of data centres.

Why care: almost every AWS resource you create lives in a Region you pick, and "how do you choose a Region?" is a standard first-round question.

**The example.** Each Region has a name and a code. When you create a server or a database, you choose the Region first:

```
ap-south-1      Asia Pacific (Mumbai)
eu-central-1    Europe (Frankfurt)
us-east-1       US East (N. Virginia)
```

A server created in `ap-south-1` runs in Mumbai. A user in India reaches it quickly; a user in Brazil waits longer, because every request travels further.

**How it works.** Regions are built to be **independent** of each other: each has its own power, network and copies of the AWS services. A problem in one Region should not spread to another. Your data stays in the Region where you put it. AWS does not copy it elsewhere unless you set that up yourself.

**Choosing a Region.** Ask four questions, in this order:

1. **Law (data residency):** must the data stay inside a country or area? A German bank keeping EU customers' data inside the EU must pick an EU Region. This is a hard rule, so it comes first.
2. **Latency:** where are your users? Latency is the delay before a reply arrives; the closer the Region, the lower it is.
3. **Services:** does the Region offer every service you need? Newer services reach some Regions later.
4. **Cost:** prices for the same service differ a little between Regions.

**Rule of thumb.** Start with one Region close to most of your users that meets your legal rules. Add a second Region only when you need to serve another continent quickly or survive the loss of a whole Region.

> A Region is a separate geographic area with its own cluster of AWS data centres, isolated from other Regions. Resources and data stay in the Region you choose. I pick one by data-residency law first, then latency to users, service availability and cost.
