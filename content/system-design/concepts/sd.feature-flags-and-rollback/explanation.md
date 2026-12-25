A **feature flag** is an on/off switch that your code reads while it runs, to decide whether a user gets the new code path or the old one. The switch lives in a config store or flag service, so you can change it **without deploying**.

```python
from zlib import crc32

def checkout(user):
    pct = flags["new_checkout"]       # read from the flag store
    if flag_on(user.id, pct):
        return new_checkout(user)
    return old_checkout(user)

def flag_on(user_id, percent):
    b = crc32(user_id.encode()) % 100  # fixed bucket 0..99
    return b < percent
```

**It separates deploying from releasing.** A **deploy** puts new code on the servers. A **release** lets users actually run it. With a flag, you deploy the new checkout with the flag at 0%: the code is there, but nobody uses it yet.

**Then you roll out gradually.** Set the flag to 5%: only users whose bucket is below 5 see the new checkout. The bucket comes from a hash of the user id, so the same user always gets the same answer, and their experience doesn't flicker between versions. Watch the error rate. If it stays healthy, go to 25%, then 100%.

**If errors rise, flip it off.** Setting the flag back to 0% takes effect in seconds, on every server, with no build and no deploy. This "kill switch" is the fastest way to stop a bad feature.

**Rollback is the other safety net.** A **rollback** redeploys the previous version of the code. It is slower, minutes rather than seconds, but it undoes *any* change, including bugs outside a flag. Flags only protect code that is behind a flag.

**Neither undoes data.** If the new checkout wrote bad rows to the database, flipping the flag or rolling back stops new damage but doesn't fix those rows. Changes to stored data need their own plan, so keep them backward compatible.

**Flags have costs.**
- **Both paths must work** and be tested while the flag exists.
- **Old flags pile up** as clutter and confusing branches. Remove the flag and the old code once the rollout reaches 100% and stays healthy.

**What interviewers listen for**: how you would know it's going wrong (error rate, latency, business metrics per flag group) and what you would do in the first minute (flip the flag, then investigate).

> A feature flag is a runtime switch that decides which code path a user gets. It separates deploy from release: roll out to 5%, then 100%, and flip it off in seconds if errors rise. A rollback redeploys the old version: slower, but it undoes any code change.
