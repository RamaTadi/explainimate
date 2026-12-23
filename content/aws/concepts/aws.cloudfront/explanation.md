**CloudFront** is AWS's **CDN** (content delivery network): a worldwide set of cache servers that keep copies of your files close to your users.

Why care: "What is CloudFront and why use a CDN?" is a stock fresher question, and almost every public site on AWS puts CloudFront in front of its files.

**The problem.** Your images sit in an S3 bucket in one **region**, US East. A user in Sydney asks for `logo.png`. The request crosses the planet and back, and every user in the world adds load to that one origin.

**The pieces.**

- **Origin**: where the real files live. An S3 bucket, a load balancer, or any web server.
- **Distribution**: the CloudFront setup you create. It gets its own domain name (like `d111.cloudfront.net`, usually hidden behind your own name such as `cdn.example.com`) and lists its origins.
- **Edge locations**: hundreds of small CloudFront sites in cities worldwide. DNS sends each user to a nearby one.
- **Regional edge caches**: a few larger caches between the edges and the origin, so several edges can share one copy.

**How a request flows.**

1. The Sydney user's request reaches the Sydney edge. The edge does not have `logo.png`: a **miss**.
2. The edge asks the regional edge cache; on another miss, that cache fetches the file from the origin. Both keep a copy.
3. The next Sydney user gets a **hit**: served from the edge, a short trip, the origin untouched.
4. A user in another nearby city misses at their own edge but hits at the shared regional cache, so the origin is still untouched.

**Not just static files.** A distribution can route by path: `/images/*` from the S3 bucket with caching, `/api/*` to a load balancer with caching off. Even uncached requests gain, because the secure connection is set up at the nearby edge and the rest of the trip runs over AWS's own private network instead of the public internet.

**What it gains.** Lower latency for users, far less traffic and cost on the origin, and spikes absorbed by many edges. 

> CloudFront is AWS's CDN. A distribution fronts an origin such as an S3 bucket; DNS sends users to a nearby edge location, which serves cached copies and fetches from the origin, via a regional edge cache, only on a miss.
