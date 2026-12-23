Two different promises are easy to mix up. **Durability** is the chance your data is never lost. **Availability** is the chance you can reach it right now.

**Why care:** "What does 11 nines mean?" and "durability vs availability?" are standard S3 questions, and mixing them up is a common wrong answer.

**How S3 makes data durable**

- When you PUT an object into S3 Standard, S3 stores copies on many devices spread across **at least three Availability Zones** (AZs, separate data centres in one Region) before it answers "success".
- S3 constantly checks those copies. If a disk dies, it **repairs** the lost copy from the healthy ones, quietly, without you doing anything.
- The result is designed **durability of 99.999999999%** ("11 nines") per object per year. In plain terms: store 10 million objects and you would expect to lose one about once every 10,000 years.

**Availability is a separate number**

- If an AZ has a power or network problem, some requests may fail or slow down for a while. Your data is still safe in the other AZs; you just can't always reach it in that moment.
- S3 Standard is designed for **99.99% availability**, which still allows roughly 53 minutes a year when requests may fail. So clients should retry.
- Cheaper classes trade some of this away. One Zone-IA keeps data in a single AZ, so a destroyed AZ means lost data.

**Consistency**

- S3 is **strongly consistent** for reads after writes: once a PUT or DELETE succeeds, every later GET or LIST sees the change. You don't need to wait or poll.

**What durability does not cover**

- S3 faithfully keeps whatever *you* tell it. If your app deletes or overwrites an object by mistake, 11 nines keeps the mistake. Protection against that comes from versioning, replication to another account, and backups.

**Rule of thumb:** durability protects against hardware failure, availability is about reaching the data, and versioning protects against your own mistakes.

> Durability is the chance data is never lost; availability is the chance you can reach it now. S3 Standard copies objects across at least three AZs and self-heals for 11 nines durability, is designed for 99.99% availability, and is strongly consistent after writes, but it won't undo your own deletes.
