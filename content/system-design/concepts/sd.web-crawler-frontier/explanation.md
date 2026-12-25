A **web crawler** downloads pages by following links: fetch a page, find its links, fetch those, and so on. Search engines use crawlers to discover the web. Two things go wrong immediately: pages link to each other in loops, and a careless crawler can flood one website with requests.

**The URL frontier** is the to-do list: a queue of URLs not yet fetched. The crawler loop is short:

```text
take a URL from the frontier
fetch the page
extract its links
for each link: if not seen before, mark it seen and add it to the frontier
```

**Dedup: a seen-set.** Page `a/1` links to `a/2`, and `a/2` links back to `a/1`. Without memory, the crawler would fetch them forever. So before queuing a link, check a **seen-set** of every URL already queued; if it is there, drop the link. Links are first **normalized** (lower-case host, drop `#fragments`) so two spellings of one URL count once. At billions of URLs, an exact set is huge, so crawlers often use a **Bloom filter**: a compact bit array that can say "definitely new" or "probably seen". A rare false "seen" only skips one new page, which is acceptable.

**Politeness: do not overload a site.** If the frontier holds `a/1, a/2, a/3, a/4` in a row, many workers would hit the same site at once, slowing it down for real users and possibly getting the crawler blocked. The fix is to split the frontier into **one queue per site (host)**. Each host has a **next-allowed time**. A worker takes a URL only from a host whose time has come, and after the fetch sets that host's next-allowed time to now plus a delay (say 1 second, illustrative). Meanwhile workers fetch from other hosts, so the crawler stays busy while each site sees a gentle, steady rate. The crawler also reads each site's `robots.txt` file, where the site lists the paths it does not want crawled, and obeys it.

```text
t=0.0 a/1   t=0.3 b/1   t=0.6 c/4   t=1.0 a/2   t=1.6 c/5   t=2.0 a/3
```

**At scale** the frontier is a durable queue split across many machines, usually by host, so each host's queue and timer live on exactly one machine.

> A crawler is a loop over a URL frontier: take a URL, fetch, extract links, and queue only links not in the seen-set (a Bloom filter at scale). For politeness, keep one queue per host with a next-allowed time so no site is hit faster than its delay.
