**Back-of-envelope estimation** is quick arithmetic with rounded numbers to find out roughly how big a system must be: how many requests per second it gets, and how much data it stores.

**Why care:** the numbers decide the design. 100 requests per second fits one server. 100,000 does not. Interviewers ask you to estimate to see whether your design matches the scale.

**Example: a photo app.** Start from stated assumptions (illustrative):

```text
10 million daily active users
each uploads 1 photo and views 50 photos a day
one photo is about 2 MB; peak traffic is about 2x average

1 day is about 100,000 seconds          (really 86,400)
uploads: 10M / 100,000   = 100 per second
reads:   500M / 100,000  = 5,000 per second, 10,000 at peak
storage: 10M x 2 MB      = 20 TB a day
         20 TB x 365     = about 7 PB a year
```

A terabyte (TB) is 1,000 gigabytes; a petabyte (PB) is 1,000 terabytes. **QPS** means queries (requests) per second.

**How the method works.**
- Go from what you know to what you need: users, then actions per user, then actions per second, then bytes.
- **Round hard.** Use 100,000 seconds a day and powers of ten. The exact answers here are 116 uploads per second and 7.3 PB. Both are the same order of magnitude as the rounded ones, and the order of magnitude is all you need.
- Estimate the peak, not just the average, because servers must survive the busiest hour.

**What the numbers tell you.**
- 100 uploads per second of photo details fits one database.
- 5,000 to 10,000 image reads per second, 50 times the writes, is read-heavy. Put a cache and a **CDN** (content delivery network: servers near users that keep copies) in front.
- Petabytes of images belong in object storage, a service built for huge files, not in database rows.

**Habits.** Say each assumption out loud so the interviewer can change it. Write the chain down so you can redo it quickly. Spend about five minutes, not twenty: the goal is a decision, not a precise number.

> I state assumptions, round a day to 100,000 seconds, and go from users to requests per second, peak and storage per year. I only need the order of magnitude, because it decides the design: caches, sharding or object storage.
