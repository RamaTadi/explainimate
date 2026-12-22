A **CDN** (content delivery network) is a group of cache servers spread around the world that keep copies of your files close to your users.

Why care: "What is a CDN and why use one?" is one of the most common fresher questions. CDNs are why images and videos load quickly anywhere in the world.

**The problem.** Your website runs on one server in the US, called the **origin** (the server that owns the real files). A user in Mumbai asks for `logo.png`. The request travels around the world and back. Distance costs time, and every user on Earth adds load to that one server.

**How a CDN fixes it.**

1. The CDN runs **edge servers** in many cities: Mumbai, London, Sydney and so on. Each is a cache.
2. When the browser looks up `cdn.example.com`, **DNS** (the internet's name-to-address lookup) answers with the address of a **nearby edge**.
3. The edge checks its cache. On a **hit**, it returns the file from close by: a short trip.
4. On a **miss**, the edge fetches the file from the origin once, keeps a copy, and returns it. The next Mumbai user gets a hit.

Each edge fills itself on its own first miss, so the London edge pulls `logo.png` the first time someone in London asks.

**What it gains.**

- **Speed**: most requests travel a short distance.
- **Less origin load**: the origin serves each file roughly once per edge, not once per user.
- **Spike protection**: a sudden crowd is spread over many edges.

**What to put on a CDN.** Files that are the same for everyone: images, video, CSS (style sheets) and JavaScript files, and public pages. Not personal responses such as a user's cart or account page.

**Pull vs push.** In a **pull** CDN, edges fetch from the origin on the first miss, as above; this is the usual setup. In a **push** CDN, you upload files to the CDN ahead of time, which suits big files or a planned launch, so no user waits on a first miss.

> A CDN is a network of edge caches near users. DNS sends each user to a nearby edge, which serves cached files quickly and fetches from the origin only on a miss. It cuts latency and origin load, and suits files that are the same for everyone.
