# AWS — curated concept priorities for Backward Propagation

_Researched 2026-11-28. ID prefix `aws.`. No `aws.*` IDs exist yet in `content/ids.json` (only `content/aws/domain.json`)._

## Review (2026-11-28, audience: 20–50 LPA)

Reviewed for Indian SDE-2/senior backend, data and ML engineers (not FAANG staff loops). Tier 1 trimmed to 21 mechanism-first items; Aurora internals and pure decision tables moved out.

**Tier 1 (21):** iam-roles-and-sts · iam-policy-evaluation · vpc-packet-path · security-groups-vs-nacls · vpc-endpoints-privatelink · data-transfer-costs · regions-azs-failure-domains · elb-alb-vs-nlb · ec2-auto-scaling · compute-choice · s3-data-model-consistency · s3-security-access-control · lambda-execution-model · lambda-concurrency-scaling · dynamodb-partitions-and-keys · dynamodb-secondary-indexes · dynamodb-access-pattern-modeling · sqs-delivery-semantics · rds-ha-and-read-replicas · disaster-recovery-strategies · cloudfront-caching

**Changes**
- **Promoted to Tier 1:** `compute-choice` (asked in nearly every interview at this level), `disaster-recovery-strategies` (RTO/RPO + four patterns, standard design question).
- **Moved Tier 1 to Tier 2:** `aurora-storage-architecture` (senior DB deep dive; the "Aurora vs RDS" answer folds into `rds-ha-and-read-replicas`; no longer a flagship), `s3-storage-classes-lifecycle` (table content; question-only), `messaging-choice` (text + question; queue-vs-log owned by `sd.message-queues-vs-logs` per §2).
- **Flagships:** now 6 (aurora removed): iam-policy-evaluation · vpc-packet-path · security-groups-vs-nacls · dynamodb-partitions-and-keys · lambda-execution-model · sqs-delivery-semantics.
- **Judgment pass, confirmed unchanged:** all remaining Tier 1 placements; Tier 2 items (`kinesis-data-streams`, `step-functions-orchestration`, `redshift-architecture`, `data-lake-athena-glue` stay Tier 2 as they matter mainly for data-eng roles); Tier 3 table (`cognito-auth` could suit full-stack roles but stays optional); Skip list.
- **Added probes:** policy-statement anatomy in `iam-roles-and-sts`; an ECS/EKS-basics chapter in `compute-choice`.
- No new Skip entries.

**Facts to verify (verdicts)**
- DynamoDB on-demand price cut Nov 2024 (~50%; Global Tables ~67%): **Verified**.
- SQS max message size 1 MiB (raised from 256 KiB in 2025): **Verified** (cite just "2025").
- API Gateway 29 s integration timeout raisable for regional REST APIs (June 2024): **Verified**.
- Lambda INIT billing Aug 1 2025; per-function scaling 1,000 envs / 10 s (Nov 2023); S3 strong consistency Dec 2020; public IPv4 $0.005/hr Feb 2024; OAC Aug 2022; NLB SGs Aug 2023; RCPs Nov 2024; Aurora DSQL GA 2025: **Verified**.
- DynamoDB multi-Region strong consistency GA in 2025: **Verified** (exact date **Unverified**).
- Exact per-GB prices (NAT $0.045, cross-AZ $0.01 each way): **Verified** for us-east-1 but region-dependent; keep in notes.
- "Partitions never merge back": **Unverified (check primary docs)**.

---

## 1. Summary

- AWS interviews (backend, SRE/cloud, data eng, SA) rarely ask "what is service X". They probe **mechanisms and trade-offs**: why did this request get AccessDenied, where does this packet go, why is this DynamoDB table throttling, and why is the NAT line on the bill so big. The list is built around ~20 mechanisms. It does not follow the service catalog.
- **Strongest evidence:** official docs (IAM evaluation logic, DynamoDB partition and GSI back-pressure docs, Lambda scaling docs, the Aurora quorum blog and SIGMOD'18 paper), SAA-C03 domain weights (Secure 30% / Resilient 26% / High-performing 24% / Cost-optimized 20%), and many practitioner cost post-mortems (NAT processing, cross-AZ transfer, missing S3 gateway endpoints).
- Interview reports from Glassdoor, Blind and guides keep returning to the same themes: VPC design (public/private subnets, CIDR planning, SG vs NACL, PrivateLink), least-privilege IAM, choosing ECS/Fargate/EKS/Lambda, NAT cost, and messaging choice (SQS/SNS/Kinesis/EventBridge).
- **Search limits:** Reddit, HN and Blind threads mostly did not appear directly in search (results came via blogs, mirrors and aggregators), and docs.aws.amazon.com could not be fetched from this sandbox. Practitioner sentiment is therefore partly second-hand. Tier placement is my **judgment**, informed by those signals, and is marked where a point is source-backed.
- **Animation-worthy core:** IAM evaluation flow, VPC packet path, DynamoDB partitioning and GSI propagation, Lambda execution-environment lifecycle and concurrency, SQS visibility timeout, the Aurora quorum, and CloudFront cache hit/miss. Pricing and storage-class content is better taught as tables or text plus recall.
- **Dated facts to keep current:** S3 strong consistency (Dec 2020); CloudFront OAC (Aug 2022); NLB security groups (Aug 2023); public IPv4 charge (Feb 2024); S3 conditional writes (Aug and Nov 2024); RCPs (Nov 2024); Lambda INIT billing (Aug 1 2025); Lambda scaling at 1,000 environments per 10 s per function (Nov 2023).

---

## 2. Tier 1 — Must-have (21)

### 1. `aws.iam-roles-and-sts` — IAM principals, roles and temporary credentials
- **Review:** **[judgment → confirmed]**
- **Why:** Every AWS design answer assumes it. Trust policy vs permissions policy is the #1 IAM confusion in practitioner write-ups ("who may enter" vs "what they may do"). SAA-C03's Secure domain is the largest at 30%.
- **Probes:** anatomy of a policy statement (Effect/Action/Resource/Condition, wildcards, identity vs resource-based); user vs role vs group; how an EC2 instance or Lambda gets credentials (instance profile, execution role, IMDS); `sts:AssumeRole` for cross-account access; why long-lived access keys are bad; IMDSv2 and SSRF (the Capital One 2019 breach is the classic story); IAM Identity Center for humans; OIDC federation for CI (GitHub Actions) instead of stored keys.
- **Misconceptions:** "a role has credentials" (no: STS issues short-lived session credentials when the role is assumed); "the trust policy grants permissions" (no: it only controls who can assume the role); `Principal: "*"` in a trust policy without conditions effectively lets any AWS account try.
- **Animation:** Show an app on EC2 calling the IMDS token endpoint, which hands it STS credentials (with an expiry clock ticking). Then a cross-account AssumeRole: the trust-policy gate in account B checks the caller ARN, a session is issued, and S3 is called. End on the two distinct failure points: "not authorized to perform sts:AssumeRole" vs AccessDenied on s3:GetObject. **Animation-worthy.**
- **Prereqs:** none (entry point).

### 2. `aws.iam-policy-evaluation` — How AWS decides Allow vs Deny
- **Review:** **[judgment → confirmed]**
- **Why (source-backed):** AWS documents a precise flow. Any applicable explicit Deny wins. Organizations SCPs (and, since Nov 2024, RCPs, resource control policies) must allow. Resource-based policies are checked next. The identity policy, permissions boundary and session policy must all allow. Anything else is an implicit deny. Guardrails (SCP, RCP, boundary, session policy) **never grant**; they only cap.
- **Probes:** "an admin user gets AccessDenied, list everything that could cause it"; same-account vs cross-account (cross-account needs the identity policy in account A **and** the resource policy in account B; same-account can be satisfied by either side for most principals); KMS key policies are mandatory (an IAM allow alone is not enough unless the key policy delegates to IAM); condition keys (`aws:SourceVpce`, `aws:PrincipalOrgID`, `aws:SecureTransport`); NotAction and NotPrincipal traps; ABAC with tags.
- **Misconceptions:** "an SCP Allow grants access"; "a permissions boundary adds permissions"; "AdministratorAccess bypasses SCPs" (only the management account is exempt from SCPs); "resource policy plus permissions boundary interplay is the same for roles and sessions" (the docs distinguish role-ARN grants from session-ARN grants).
- **Animation:** A request card (principal, action, resource, context) moves through a flowchart of gates. Each gate lights green, grey (no statement) or red. Run 4–5 scenarios side by side: an explicit Deny short-circuits; an SCP silently lacks an allow; a cross-account case needs both sides; a KMS key-policy miss. **Highly animation-worthy.** This is the flagship IAM lesson.
- **Prereqs:** `aws.iam-roles-and-sts`.

### 3. `aws.vpc-packet-path` — VPC, subnets, route tables, IGW and NAT gateway
- **Review:** **[judgment → confirmed]**
- **Why:** Practitioners repeatedly name VPC design as a weak spot in SAA-C03 prep. A common prompt is "design a VPC for N services across 3 environments with non-overlapping CIDRs". The topic sits behind every cost and security answer.
- **Probes:** what makes a subnet "public" (its route table has `0.0.0.0/0 → igw-*`, plus instances have public IPs); NAT gateway placement (one per AZ, in a public subnet); why private instances can reach out but not be reached; longest-prefix-match routing; the `local` route; IPv6 with an egress-only IGW; CIDR planning for peering; the 5 reserved IPs per subnet.
- **Misconceptions:** "public subnet" is a VPC setting (it is only a route); a NAT gateway is HA across AZs (it is zonal, so a single NAT GW is both an AZ single point of failure and a cross-AZ cost source); the IGW does NAT for private IPs (it does 1:1 translation only for instances with public IPs).
- **Animation:** Draw a 2-AZ VPC. A packet from a private instance consults the subnet route table, goes to NAT GW (source rewritten), then the public route table, then the IGW, then the internet, and the response comes back. Contrast with an inbound attempt that has no route, and with a public instance going straight through the IGW. Show a cross-AZ hop to a NAT in AZ-b with a $ meter. **Highly animation-worthy.**
- **Prereqs:** none (networking basics from core-cs helpful).

### 4. `aws.security-groups-vs-nacls` — Stateful vs stateless filtering
- **Review:** **[judgment → confirmed]**
- **Why:** A near-universal interview question and SAA staple. Source-backed basics: SGs are stateful, allow-only, attached to ENIs and can reference other SGs. NACLs are stateless, ordered, support allow and deny, and apply at the subnet boundary.
- **Probes:** ephemeral ports (1024–65535) on NACL outbound rules; SG-references-SG chaining (ALB SG to app SG to DB SG); how to block one bad IP (NACL deny or WAF, since an SG can't deny); NLB security groups (supported since Aug 2023, previously not); VPC Flow Logs for debugging REJECTs.
- **Misconceptions:** "NACLs are the main firewall" (best practice is SGs as the primary control, NACLs as a coarse backstop); forgetting return traffic for NACLs; "SG rules are evaluated in order" (they are not: any matching allow wins).
- **Animation:** A request packet crosses the NACL inbound check, the SG inbound check and reaches the instance. The response packet passes the SG automatically (connection-tracking table shown) but is evaluated fresh by the NACL outbound rules, where a missing ephemeral-port rule drops it. **Animation-worthy** (short; could also be chapter 4 of the VPC lesson, but its question frequency justifies its own ID).
- **Prereqs:** `aws.vpc-packet-path`.

### 5. `aws.vpc-endpoints-privatelink` — Gateway endpoints, interface endpoints and PrivateLink
- **Review:** **[judgment → confirmed]**
- **Why (source-backed):** Missing S3 gateway endpoints are the most common root cause in NAT-bill post-mortems. S3/DynamoDB traffic through a NAT GW pays about $0.045/GB processing even in-region, while a gateway endpoint is free. Interview guides list PrivateLink for internal service exposure.
- **Probes:** gateway endpoint (S3 and DynamoDB only; a prefix-list route in the route table; free) vs interface endpoint (an ENI with private IPs in your subnets; DNS override; hourly charge per AZ plus per-GB); endpoint policies; bucket policy `aws:SourceVpce` conditions; exposing your own service via NLB plus an endpoint service; PrivateLink vs peering (unidirectional, no CIDR overlap issues).
- **Misconceptions:** "VPC endpoints are always cheaper" (interface endpoints cost money in every AZ; for low traffic NAT can be cheaper); "a gateway endpoint works from on-prem or a peered VPC" (no, only from route tables in that VPC); private DNS must be enabled for SDKs to use the interface endpoint transparently.
- **Animation:** The same S3 GET drawn twice: via NAT (meter ticking per GB) vs via a gateway-endpoint route (`pl-xxxx` prefix list wins on longest-prefix match). Then an interface endpoint: DNS resolves `sqs.us-east-1.amazonaws.com` to a private ENI IP. **Animation-worthy.**
- **Prereqs:** `aws.vpc-packet-path`.

### 6. `aws.data-transfer-costs` — Where the bill really comes from: egress, cross-AZ, NAT and IPv4
- **Review:** **[judgment → confirmed]**
- **Why (source-backed):** This is the most-cited source of AWS "surprise bills" in practitioner posts (Last Week in AWS, DEV and Builder Center post-mortems with $9k–$36k/yr examples). Cost is 20% of SAA-C03 and a favourite senior-interview follow-up ("what would this design cost?").
- **Probes:** cross-AZ is $0.01/GB **each direction**, so about 2¢/GB effective (Corey Quinn's point); NAT GW has hourly plus per-GB processing charges, stacked on transfer; internet egress tiers; inbound is free; CloudFront egress vs S3 egress; the public IPv4 charge of $0.005/hr per address (from Feb 1 2024), including idle EIPs; chatty microservices spread across AZs; replication traffic (Kafka/RDS/ES cross-AZ).
- **Misconceptions:** "same region = free"; "the NAT gateway hourly is the cost" (the per-GB processing usually dominates); "ALB cross-zone is billed" (ALB has no inter-AZ charge for LB-to-target traffic, while NLB/GWLB cross-zone is billed; verify current pricing pages); exact prices vary by region and change, so teach shapes, not numbers.
- **Animation:** A "cost map" overlay on the 2-AZ VPC diagram: flows animate with per-GB tags (intra-AZ free, cross-AZ 1¢ + 1¢, NAT +4.5¢, internet egress ~9¢). Then a refactor (gateway endpoint, AZ-affine routing, CloudFront) shrinks the meters. **Animation-worthy** as a capstone. Keep the numbers in step `notes` with "us-east-1, verify".
- **Prereqs:** `aws.vpc-packet-path`, `aws.vpc-endpoints-privatelink`.

### 7. `aws.regions-azs-failure-domains` — Regions, AZs and designing for failure
- **Review:** **[judgment → confirmed]**
- **Why:** This is the base vocabulary of the Resilient domain (26%) and every "make it highly available" answer. It is less about trivia than about blast radius.
- **Probes:** AZ = one or more discrete data centres with independent power and network; zonal vs regional vs global services (EC2 and EBS are zonal; S3, DynamoDB and SQS are regional and multi-AZ by design; IAM, Route 53 and CloudFront are global, with control planes concentrated in us-east-1); static stability; control plane vs data plane (lessons from the us-east-1 outages of 2021 and Oct 2025); AZ IDs vs names (`use1-az1` vs `us-east-1a` differ across accounts).
- **Misconceptions:** "multi-AZ = multi-region DR"; "us-east-1a is the same physical AZ in every account"; "a regional service can't be affected by a single AZ".
- **Animation:** A map zooms from Region to 3 AZs to data centres. Kill one AZ and show which resources (a single NAT, a single-AZ RDS, an EBS volume) go dark vs which survive (S3, a multi-AZ ASG). **Moderately animation-worthy.** It could be the opening chapter of the DR lesson. Keep it as its own short concept because many other concepts depend on it.
- **Prereqs:** none.

### 8. `aws.elb-alb-vs-nlb` — Load balancers: ALB vs NLB (and GWLB)
- **Review:** **[judgment → confirmed]**
- **Why:** A standard interview comparison and a frequent design decision. NLB security groups (Aug 2023) and source-IP preservation are frequent gotchas.
- **Probes:** L7 (host/path routing, HTTP/2 and gRPC, WAF, auth, sticky sessions) vs L4 (TCP/UDP/TLS, static IP per AZ, millions of connections/sec, low latency, preserves client IP); target types (instance, IP, Lambda, ALB-as-target-of-NLB for static IPs); health checks and deregistration delay (connection draining); cross-zone load balancing defaults (on for ALB, off for NLB); X-Forwarded-For vs proxy protocol v2; why CLB is legacy.
- **Misconceptions:** "an ALB has static IPs" (it doesn't; put an NLB or Global Accelerator in front); "NLB can't have SGs" (outdated since 2023); a health check passing on `/` while dependencies are dead (shallow vs deep health checks).
- **Animation:** Requests fan out through the ALB, inspecting the HTTP path (`/api` goes to target group A, `/img` to B) vs the NLB passing TCP flows through with the client IP intact. Then deregistration: in-flight requests drain while new ones skip the target. **Animation-worthy.**
- **Prereqs:** `aws.vpc-packet-path`.

### 9. `aws.ec2-auto-scaling` — Auto Scaling groups, scaling policies and health
- **Review:** **[judgment → confirmed]**
- **Why:** This is the core compute-elasticity mechanism. Questions about ASG with ALB health checks, warm-up and lifecycle hooks are everywhere in SA and SRE interviews.
- **Probes:** launch templates; desired/min/max; target tracking vs step vs scheduled vs predictive; default instance warm-up (2022) vs health-check grace period; ELB health checks are **off by default** for ASG replacement (source-backed), so you must enable them; lifecycle hooks (drain or bootstrap) and warm pools; AZ rebalancing; mixed instances plus Spot; instance refresh for rolling deploys; scaling on queue depth (backlog per instance) instead of CPU.
- **Misconceptions:** "the ASG replaces instances failing ALB checks" (only if ELB health checks are enabled); "scale on CPU always" (for queue workers use backlog per instance); "scale-in is safe" (without connection draining or termination hooks, in-flight work is lost; termination hooks are best-effort).
- **Animation:** A load curve rises, the target-tracking controller adds instances (each greyed out during warm-up and excluded from the metric), and the ALB starts routing once health checks pass. An unhealthy instance gets replaced. Scale-in drains and terminates. **Animation-worthy** (a control loop over time).
- **Prereqs:** `aws.elb-alb-vs-nlb`, `aws.regions-azs-failure-domains`.

### 10. `aws.compute-choice` — EC2 vs ECS on EC2 vs Fargate vs EKS vs Lambda
- **Review:** **[judgment → revised: promoted Tier 2 → Tier 1. "ECS vs Fargate vs EKS vs Lambda vs EC2" is asked in almost every backend/SA interview at this level. Short lesson; add an ECS/EKS-basics chapter (task vs pod, service vs deployment, task role vs node role) so no separate container lesson is needed.]**
- **Why (source-backed):** "When would you choose ECS on EC2, Fargate or EKS?" appears verbatim in interview guides. It is a decision lesson.
- **Probes:** control vs operational burden; pricing shape (per-second instance vs per-vCPU-second Fargate vs per-request plus GB-s Lambda); long-running/stateful/GPU workloads; cold starts; the Kubernetes tax; App Runner as an aside.
- **Misconceptions:** "Lambda is always cheaper" (at sustained high throughput it often isn't); "EKS is required for containers".
- **Animation:** A decision tree plus a cost-vs-utilisation chart where the lines cross. **Text/chart-heavy.** A short lesson.
- **Prereqs:** `aws.lambda-execution-model`, `aws.ec2-auto-scaling`.

### 11. `aws.s3-data-model-consistency` — S3: objects, keys, consistency and concurrency
- **Review:** **[judgment → confirmed]**
- **Why (source-backed):** S3 became **strongly read-after-write consistent for all GET, PUT and LIST operations on Dec 1 2020** (no extra cost, all regions). Many interviewers and blog posts still cite the old eventual model, which makes it a great "gotcha" question. Conditional writes (`If-None-Match: *` Aug 2024; `If-Match` ETag compare-and-swap Nov 2024) now enable locks and leader election on S3.
- **Probes:** flat key space ("folders" are a console illusion); object immutability (an overwrite replaces the whole object, with no append except S3 Express One Zone appends since late 2024); versioning plus delete markers; concurrent writers (last writer wins, unless conditional writes are used); multipart upload (needed for objects over 5 GB, recommended over ~100 MB; incomplete MPUs cost money, so add a lifecycle rule); 5 TB max object; presigned URLs.
- **Misconceptions:** "S3 is eventually consistent" (outdated since 2020); "strong consistency means S3 gives you locking" (it didn't until conditional writes); bucket configuration changes and cross-region replication are **still not** instant (CRR is async); "deleting in a versioned bucket frees space".
- **Animation:** A timeline with two clients. Pre-2020, a PUT is followed by a GET returning a 404 or stale object (labelled historical). Post-2020, the GET sees the new version immediately. Then two writers race with `If-Match`: one gets 200, the other 412. **Animation-worthy** (concurrency over a timeline).
- **Prereqs:** none.

### 12. `aws.s3-security-access-control` — Bucket policies, Block Public Access, encryption and the public-bucket problem
- **Review:** **[judgment → confirmed]**
- **Why:** Leaky buckets are the most famous AWS security failure class. Defaults changed: SSE-S3 has been on by default for new objects since Jan 2023, and Block Public Access is on with ACLs disabled (Object Ownership: bucket owner enforced) for new buckets since Apr 2023.
- **Probes:** bucket policy vs IAM vs (legacy) ACLs; Block Public Access at account and bucket level; SSE-S3 vs SSE-KMS (KMS request costs and throttling; S3 Bucket Keys) vs SSE-C; enforcing TLS (`aws:SecureTransport`); `aws:SourceVpce` lock-down; Access Points; CloudFront OAC in front of a private bucket.
- **Misconceptions:** "encryption at rest protects against a public bucket" (no: S3 decrypts for any authorised reader); "ACLs are still the way to share"; SSE-KMS cross-account reads need key-policy permission too.
- **Animation:** Policy evaluation reused from `aws.iam-policy-evaluation`, scoped to S3, with Block Public Access as an override gate. **Moderate.** It could be a 6–8 min lesson reusing the evaluation-flow primitive.
- **Prereqs:** `aws.iam-policy-evaluation`, `aws.s3-data-model-consistency`.

### 13. `aws.lambda-execution-model` — Lambda execution environments, cold starts and the INIT phase
- **Review:** **[judgment → confirmed]**
- **Why (source-backed):** Cold starts are the most asked serverless topic. Billing changed on **Aug 1 2025**: the INIT phase is now billed for ZIP on-demand functions too (it was previously free for those). SnapStart now covers Java (2022), plus Python and .NET (GA Nov 2024).
- **Probes:** lifecycle INIT (extensions, runtime, your init code) → INVOKE (repeated, warm reuse) → SHUTDOWN; what to put outside the handler (SDK clients, DB connections); memory controls CPU (~1 vCPU at 1,769 MB; max 10,240 MB / 6 vCPU); 15-min max; /tmp up to 10 GB; VPC Lambdas (Hyperplane ENIs since 2019 removed the old ENI cold-start penalty); provisioned concurrency vs SnapStart (uniqueness/entropy caveats on snapshot restore); arm64/Graviton pricing.
- **Misconceptions:** "VPC Lambdas have 10-second cold starts" (outdated since 2019); "keep-warm pings solve cold starts" (they only keep ~1 environment warm, and a burst still cold-starts); "global state is shared across invocations" (only within one environment, never across).
- **Animation:** A row of execution-environment boxes. Request 1 runs a full INIT (download code, start runtime, run init code; timer bar shown in a separate billing colour) then INVOKE. Request 2 reuses the warm box. A burst of 5 concurrent requests spins up 4 new boxes. Idle boxes are reaped. SnapStart replaces INIT with "restore snapshot". **Highly animation-worthy.**
- **Prereqs:** none.

### 14. `aws.lambda-concurrency-scaling` — Concurrency, scaling limits, reserved and provisioned
- **Review:** **[judgment → confirmed]**
- **Why (source-backed):** Per-function scaling has been **1,000 execution environments every 10 s** since Nov 2023 (it was previously a region-wide burst of 500–3,000 then +500/min). The default account concurrency quota is 1,000 per region. Reserved concurrency both guarantees and caps; provisioned concurrency pre-initialises and costs money.
- **Probes:** concurrency ≈ RPS × duration (Little's law); throttling behaviour per invocation type (sync returns 429; async is retried by Lambda for up to 6 h; poll-based sources back off); reserved concurrency to protect downstream databases; the SQS event source `MaximumConcurrency` setting (2023) vs reserved concurrency; RDS connection storms leading to RDS Proxy.
- **Misconceptions:** "Lambda scales infinitely" (account quota plus scaling rate); "reserved concurrency costs money" (it is free; provisioned isn't); "unused scaling capacity accumulates" (it doesn't: no banking).
- **Animation:** A Little's-law gauge. Traffic ramps, environments are added in steps of up to 1,000 per 10 s, and they hit the account ceiling, so requests turn red (429). Then reserved concurrency carves a slice for function A, starving B. **Animation-worthy.**
- **Prereqs:** `aws.lambda-execution-model`.

### 15. `aws.dynamodb-partitions-and-keys` — DynamoDB partitioning, key design and hot partitions
- **Review:** **[judgment → confirmed]**
- **Why (source-backed):** This is the single most important DynamoDB idea and the centre of Rick Houlihan's talks. Each partition serves **≤3,000 RCU and ≤1,000 WCU** and about 10 GB. Adaptive capacity (instant and on by default) and "split for heat" help, but **one hot key can never exceed one partition's limit**.
- **Probes:** partition key hashing to a partition; sort-key range queries within an item collection; Query vs Scan; RCU/WCU arithmetic (1 RCU = one strongly consistent read/s up to 4 KB, or 2 eventually consistent; 1 WCU = one 1 KB write/s; transactions cost 2×); write sharding (suffixing a hot key); 400 KB item limit; time-series key design; "what you know about DynamoDB may be outdated" (adaptive capacity removed the old evenly-divided-throughput behaviour).
- **Misconceptions:** "provisioned throughput is divided evenly across partitions" (true before ~2017–2018, outdated now); "on-demand mode can't throttle" (per-partition limits and the doubling-of-previous-peak behaviour still apply); "partitions merge back when load drops" (they don't; partition count only grows, which is relevant to warm throughput; **Unverified** as a precise guarantee, so phrase softly).
- **Animation:** Keys hash onto a ring of partitions. A celebrity user's key heats one partition (a heat-map glow), it throttles, and then split-for-heat divides the key range. Show the case where a single item still saturates its partition, then write sharding (`user#123#0..9`) spreading it. **Highly animation-worthy.**
- **Prereqs:** none (helpful: `system-design` consistent hashing, if it exists).

### 16. `aws.dynamodb-secondary-indexes` — GSIs vs LSIs, projection and GSI back-pressure
- **Review:** **[judgment → confirmed]**
- **Why (source-backed):** GSIs are eventually consistent, asynchronously propagated copies with their own partitions. **An under-provisioned GSI throttles base-table writes** (back-pressure; the error names the index). LSIs must be created with the table, share the partition key, and cap each item collection at **10 GB**.
- **Probes:** when to use each; projections (KEYS_ONLY / INCLUDE / ALL) and their cost; sparse indexes; GSI overloading (single-table); no strongly consistent reads on a GSI; write amplification (each GSI costs WCUs per base write; an update that changes an indexed attribute costs delete plus put).
- **Misconceptions:** "a GSI can't affect my table's writes"; "a GSI read immediately reflects my write"; "LSIs can be added later".
- **Animation:** A base-table write fans out asynchronously to GSI partitions (lag shown). The GSI's capacity bucket empties, a back-pressure arrow returns, and the base write is rejected. A sparse index only receives items that have the attribute. **Animation-worthy.**
- **Prereqs:** `aws.dynamodb-partitions-and-keys`.

### 17. `aws.dynamodb-access-pattern-modeling` — Access-pattern-first and single-table design
- **Review:** **[judgment → confirmed]**
- **Why (source-backed):** Rick Houlihan's re:Invent DAT401/403/402 talks show, for example, 23 access patterns served by 3 GSIs. AWS's own blog now presents single-table vs multi-table as a trade-off. Interviewers ask "model X in DynamoDB" (e.g., orders and products, chat, leaderboard).
- **Probes:** list access patterns first; composite sort keys (`ORDER#2026-11-28#id`); adjacency lists for many-to-many with an inverted GSI; item collections as pre-joined data; when single-table is wrong (analytics, unknown patterns, independent team ownership); how to evolve the schema; DynamoDB vs Postgres decision.
- **Misconceptions:** "single-table is mandatory best practice" (AWS itself now hedges); "DynamoDB is schemaless, so modelling is optional" (it is the opposite: the schema is in your keys); "use Scan with filters".
- **Animation:** A relational ERD (Customer, Order, Product) collapses step by step into one table. Items group under shared PKs, and each access pattern lights up the exact Query (PK, SK prefix or GSI) that serves it. **Animation-worthy** (long lesson, ~15 min).
- **Prereqs:** `aws.dynamodb-partitions-and-keys`, `aws.dynamodb-secondary-indexes`.

### 18. `aws.sqs-delivery-semantics` — SQS: at-least-once, visibility timeout, DLQs and FIFO
- **Review:** **[judgment → confirmed]**
- **Why (source-backed):** This is the core async building block. Lambda+SQS failure handling (partial batch response `ReportBatchItemFailures`, Nov 2021) and visibility-timeout sizing are common production burns.
- **Probes:** standard (at-least-once, best-effort order, near-unlimited throughput) vs FIFO (message groups, dedup ID with a 5-min window, throughput limits, high-throughput mode); visibility timeout (default 30 s, max 12 h); long polling (≤20 s); retention (default 4 d, max 14 d); redrive to a DLQ via `maxReceiveCount`, plus DLQ redrive back; idempotent consumers; partial batch failure; FIFO head-of-line blocking per group; delay queues; message size limit (256 KB historically; AWS raised it to 1 MiB in 2025 — **Verified** (put the date in notes); use S3 claim-check for large payloads).
- **Misconceptions:** "FIFO = exactly-once processing" (it is exactly-once *enqueue* within the dedup window; processing still needs idempotency); "a visibility timeout shorter than processing time is harmless" (it causes duplicates); "one failed message only retries itself" (without partial batch response, the whole batch reappears).
- **Animation:** A queue strip. A consumer receives a message, which turns translucent (invisible) with a countdown. Success deletes it. A crash lets the countdown expire, the message reappears and the receive count increments, and at maxReceiveCount it moves to the DLQ. FIFO lanes per message group show head-of-line blocking. **Highly animation-worthy.**
- **Prereqs:** none.

### 19. `aws.rds-ha-and-read-replicas` — RDS Multi-AZ vs read replicas vs Multi-AZ DB clusters
- **Review:** **[judgment → confirmed]** Absorbs the "Aurora vs RDS" answer (add one chapter: shared log-structured storage, up to 15 replicas, fast failover, I/O-Optimized).
- **Why:** This is a classic SAA and interview confusion: a Multi-AZ standby is for availability (sync, historically not readable), while read replicas are for read scaling (async, can lag, can be cross-region and promoted).
- **Probes:** failover mechanics (a DNS CNAME flip, typically 60–120 s; apps must re-resolve and reconnect); Multi-AZ DB *cluster* deployments (2022: 2 readable standbys, faster failover); replica lag and read-your-writes; backups/PITR; RDS Proxy for connection pooling and failover; storage autoscaling; the upgrade/maintenance window; RDS vs self-managed on EC2.
- **Misconceptions:** "Multi-AZ gives me read scaling" (not for classic Multi-AZ instance); "a read replica is a DR plan with zero RPO" (async, so lag means data loss); "failover is instant and transparent".
- **Animation:** A primary in AZ-a with synchronous commit acks from the standby in AZ-b, and async arrows to replicas with a lag counter. Kill AZ-a: DNS repoints to the standby and the client reconnects. A read on a lagging replica returns stale data. **Animation-worthy.**
- **Prereqs:** `aws.regions-azs-failure-domains`.

### 20. `aws.disaster-recovery-strategies` — RTO/RPO and the four DR patterns
- **Review:** **[judgment → revised: promoted Tier 2 → Tier 1. RTO/RPO and the four DR patterns are a standard senior design question; cheap to teach (chart-driven).]**
- **Why:** This is a well-known AWS DR whitepaper ladder (backup & restore → pilot light → warm standby → multi-site active/active) and a common SA interview frame.
- **Probes:** mapping business RTO/RPO to a pattern; data replication options per store (S3 CRR, DynamoDB Global Tables, Aurora Global Database, RDS cross-region replicas); Route 53 failover; testing DR; cost vs recovery time.
- **Misconceptions:** "Multi-AZ is DR"; "active/active is always best" (cost, complexity, conflict resolution).
- **Animation:** Four lanes on a timeline: a disaster strikes, and each lane shows time-to-recover and data lost (RPO gap). **Moderate.** Good as a chart-driven lesson.
- **Prereqs:** `aws.regions-azs-failure-domains`, `aws.rds-ha-and-read-replicas`.

### 21. `aws.cloudfront-caching` — CloudFront: edge caching, cache keys and origin protection
- **Review:** **[judgment → confirmed]**
- **Why:** This is the default answer for global latency and egress cost. OAC (Aug 2022) replaced OAI as the recommended way to lock an S3 origin (source-backed). Cache-key mistakes cause both low hit ratios and data leaks.
- **Probes:** edge locations vs regional edge caches vs Origin Shield; the cache key (by default the path, plus whatever the cache policy includes: headers, cookies, query strings), with forwarding more lowering the hit ratio; origin request policy vs cache policy; TTLs and `Cache-Control`; invalidations (cost and latency) vs versioned filenames; signed URLs/cookies; OAC + bucket policy; CloudFront Functions vs Lambda@Edge; WAF/Shield at the edge; dynamic acceleration.
- **Misconceptions:** "CloudFront is only for static files"; "invalidation is instant and free" (the first 1,000 paths/month are free, then charged; it propagates in seconds to minutes); "caching on the Authorization header is safe by default".
- **Animation:** A user in Sydney: the request goes to an edge POP (miss), then the regional edge cache (miss), then the origin, filling caches on the way back. A second user gets a hit. Add a cookie to the cache key and the hit ratio collapses (meter). OAC: a direct S3 request is denied while the CloudFront-signed request is allowed. **Animation-worthy.**
- **Prereqs:** `aws.s3-security-access-control` (for OAC), `aws.data-transfer-costs` (light).

---

## 3. Tier 2 — Strong (23)

### `aws.well-architected-tradeoffs` — Well-Architected: six pillars as a trade-off lens
- **Why:** It is the vocabulary of SA interviews and AWS's own review process: Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, and Sustainability (added Dec 2021). It is only valuable when taught as **trade-offs** (e.g., multi-AZ NAT = reliability vs cost), not as a list.
- **Probes:** "walk me through how you'd review this architecture"; conflicting pillars; lenses (Serverless, Data Analytics, ML).
- **Misconceptions:** treating it as a checklist to memorise.
- **Animation:** Mostly **text + question**. At most a radar/slider showing a design change moving the pillars. A short lesson.
- **Prereqs:** several Tier 1 items (capstone).

### `aws.ec2-purchase-options` — On-Demand, Savings Plans, Reserved, Spot
- **Why:** This is the largest cost lever. Spot interruptions (2-min notice, rebalance recommendations) are a classic design question.
- **Probes:** Compute vs EC2 Instance Savings Plans (2019) vs RIs; Spot for stateless/batch/CI with capacity-optimised allocation and diversification; Graviton price/performance; rightsizing.
- **Misconceptions:** "Spot is for toys"; "RIs are a reservation of capacity" (only zonal RIs reserve capacity; use On-Demand Capacity Reservations).
- **Animation:** Spot interruption flow (notice → drain → replacement in another pool). **Moderate.** Mostly text plus a table.
- **Prereqs:** `aws.ec2-auto-scaling`.

### `aws.ebs-efs-instance-store` — Block, file and ephemeral storage for EC2
- **Why:** Frequent SAA topic; real outages come from instance-store data loss and EBS throughput limits.
- **Probes:** EBS is zonal (snapshots go to S3 and can be copied across AZs/regions); gp3 (Dec 2020) decouples IOPS and throughput from size vs gp2 burst credits; io2; instance-store data loss on stop; EFS (multi-AZ NFS) vs FSx variants; EBS Multi-Attach caveats.
- **Misconceptions:** "EBS is replicated across AZs" (replicated within an AZ only); "gp2 is fine" (burst-credit exhaustion).
- **Animation:** Mostly **text + table**. The gp2 burst-bucket draining is a small stepped visual.
- **Prereqs:** `aws.regions-azs-failure-domains`.

### `aws.kms-envelope-encryption` — KMS, envelope encryption and key policies
- **Why:** This is behind every "encrypt at rest" answer. Key-policy access denials are common, and so are KMS request-rate throttles and costs with SSE-KMS.
- **Probes:** a CMK never leaves KMS (HSM-backed); GenerateDataKey → encrypt locally → store the encrypted data key; key policies are mandatory; grants; AWS-managed vs customer-managed keys; multi-region keys; S3 Bucket Keys to cut KMS calls; rotation.
- **Misconceptions:** "KMS encrypts my 5 GB file" (the direct Encrypt API limit is 4 KB; you use data keys); "an IAM allow alone is enough".
- **Animation:** Envelope encryption steps: the data key in plaintext encrypts the data and is discarded, then the encrypted data key is stored alongside. The decrypt path reverses it. **Animation-worthy** (short, ~6 min).
- **Prereqs:** `aws.iam-policy-evaluation`.

### `aws.multi-account-organizations` — Organizations, SCPs/RCPs and the landing zone
- **Why:** Account-per-environment/team is the modern baseline. SCPs are the top guardrail interview topic for platform and security roles.
- **Probes:** OU structure; SCP deny-list vs allow-list strategies; RCPs (Nov 2024) for resource-side perimeters; data perimeter (`aws:PrincipalOrgID`, `aws:ResourceOrgID`); Control Tower; centralised CloudTrail and logging accounts; break-glass.
- **Misconceptions:** "SCPs apply to the management account"; "SCPs grant permissions".
- **Animation:** An org tree where policies inherit down the OUs and intersect at the account. **Moderate.** It could be chapter 2 of the IAM evaluation lesson. Keep it separate as Tier 2.
- **Prereqs:** `aws.iam-policy-evaluation`.

### `aws.vpc-peering-transit-gateway` — Connecting VPCs and on-prem: peering, TGW, VPN, Direct Connect
- **Why:** This is the networking weak spot in cert prep, and a design question at scale ("500 microservices, 3 environments").
- **Probes:** peering is non-transitive and needs non-overlapping CIDRs; a Transit Gateway hub with route-table segmentation (per-GB processing cost); PrivateLink as an alternative; Site-to-Site VPN vs Direct Connect (latency, cost, encryption); centralised egress VPC.
- **Misconceptions:** "peering A–B and B–C lets A reach C"; "Direct Connect is encrypted by default".
- **Animation:** A mesh of peering links (n² explosion) morphs into a TGW hub. A packet from A to C is denied with peering and routed with TGW. **Animation-worthy.**
- **Prereqs:** `aws.vpc-packet-path`.

### `aws.route53-routing` — Route 53 routing policies, health checks and DNS failover
- **Why:** This covers global traffic management and DR failover. Alias vs CNAME at the zone apex is a classic.
- **Probes:** simple / weighted / latency / failover / geolocation / geoproximity / multivalue; health checks; TTL effects on failover speed; alias records (free queries to AWS resources, apex support); Global Accelerator (anycast, no DNS caching problem) as a contrast.
- **Misconceptions:** "DNS failover is instant" (client and resolver caching, TTL).
- **Animation:** A resolver query whose answer changes per policy; failover with TTL countdowns in clients. **Moderate.**
- **Prereqs:** `aws.regions-azs-failure-domains`.

### `aws.api-gateway-patterns` — API Gateway (REST vs HTTP APIs), throttling and integration
- **Why:** This is the front door of serverless designs.
- **Probes:** REST vs HTTP API features and price; the 29 s integration timeout (raisable for regional REST APIs since June 2024, with a possible reduction in account-level throttle quota — **Verified**); usage plans and throttling (token bucket); authorisers (Lambda, Cognito, JWT); caching; direct service integrations (API GW → SQS without Lambda); API GW vs ALB → Lambda vs Lambda function URLs.
- **Misconceptions:** "API GW scales infinitely" (account RPS throttle defaults to 10k with a 5k burst).
- **Animation:** A token-bucket throttle (could reuse a system-design primitive). **Moderate/low.** Mostly text.
- **Prereqs:** `aws.lambda-concurrency-scaling`.

### `aws.lambda-invocation-and-retries` — Sync vs async vs poll-based invocation and error handling
- **Why:** This is the top production gotcha after cold starts: duplicate processing, poison messages, and silently dropped async events.
- **Probes:** sync (the caller retries); async (Lambda's internal queue, 2 retries by default, max event age up to 6 h, destinations vs DLQ); event source mappings (SQS: batch and partial failure; Kinesis/DynamoDB Streams: a shard blocks on error, so use bisect-on-error, max retry attempts and on-failure destinations); idempotency (Powertools).
- **Misconceptions:** "Lambda runs once per event"; "a Kinesis error only affects one record" (it blocks the shard).
- **Animation:** Three lanes showing what happens on a thrown error in each model. **Animation-worthy.**
- **Prereqs:** `aws.lambda-execution-model`, `aws.sqs-delivery-semantics`.

### `aws.kinesis-data-streams` — Kinesis shards, partition keys and consumers
- **Why:** This is the streaming staple for DE interviews.
- **Probes:** a shard is 1 MB/s or 1,000 records/s in and 2 MB/s out (shared), and enhanced fan-out gives 2 MB/s per consumer per shard; retention 24 h to 365 d; on-demand vs provisioned; hot shards; resharding; KCL checkpoints in DynamoDB; Firehose for delivery to S3/Redshift (buffering); Kinesis vs MSK.
- **Misconceptions:** "more consumers is free" (shared read throughput unless EFO); "ordering is global" (it is per shard).
- **Animation:** Records hash by partition key into shards; consumers move offset pointers; a shard splits. **Animation-worthy** (could share primitives with the DynamoDB partition lesson).
- **Prereqs:** `aws.messaging-choice`.

### `aws.step-functions-orchestration` — Step Functions: orchestration vs choreography
- **Why:** This answers saga, workflow and long-running-process design questions.
- **Probes:** Standard (exactly-once workflow execution, up to 1 year, priced per state transition) vs Express (at-least-once, ≤5 min, priced per duration); retries/catch; the Map state (distributed map over S3); callback (`.waitForTaskToken`); the saga pattern; Step Functions vs EventBridge choreography.
- **Misconceptions:** "Express workflows are just cheaper Standard ones" (the semantics differ).
- **Animation:** A state machine executing with a failure, a retry with backoff, then a compensating step (saga). **Animation-worthy.**
- **Prereqs:** `aws.messaging-choice`.

### `aws.dynamodb-streams-and-cdc` — DynamoDB Streams, TTL and event-driven patterns
- **Why:** These power the outbox pattern, materialised views and aggregations; a very common follow-up after modelling.
- **Probes:** 24 h retention; per-item ordering; shards; Lambda triggers; TTL deletes arrive as stream records (with a delay, typically within days; never rely on it for exact timing); Kinesis Data Streams for DynamoDB as an alternative.
- **Misconceptions:** "TTL deletes at exactly the expiry time".
- **Animation:** Writes produce stream records consumed by Lambda to update an aggregate item. **Moderate.**
- **Prereqs:** `aws.dynamodb-partitions-and-keys`, `aws.lambda-invocation-and-retries`.

### `aws.dynamodb-consistency-and-transactions` — Read consistency, conditional writes and transactions
- **Why:** This is the core of correctness questions (double-spend, inventory). Optimistic locking with conditions is a classic.
- **Probes:** eventually vs strongly consistent reads (2× RCU; not on GSIs); condition expressions; version-number optimistic locking; TransactWriteItems (up to 100 items, 2× cost, idempotency token); Global Tables last-writer-wins vs the multi-region strong consistency option (MRSC; announced re:Invent 2024, GA in 2025 — **Verified** as GA, exact date Unverified).
- **Misconceptions:** "DynamoDB has no transactions" (it has since 2018); "Global Tables are strongly consistent by default".
- **Animation:** Two writers racing with a ConditionExpression; one fails. **Moderate.**
- **Prereqs:** `aws.dynamodb-partitions-and-keys`.

### `aws.dynamodb-capacity-modes` — On-demand vs provisioned, autoscaling and cost
- **Why:** This is a cost and throttling decision. On-demand prices dropped ~50% in Nov 2024 (and Global Tables ~67%) — **Verified** from review knowledge; still keep exact numbers in step `notes`. That shifted the default recommendation toward on-demand.
- **Probes:** autoscaling lag vs spikes; warm throughput (2024) and pre-warming for launches; on-demand max throughput settings; reserved capacity.
- **Misconceptions:** "on-demand is never throttled".
- **Animation:** A traffic spike against autoscaling's lagged capacity line, compared with on-demand doubling. **Moderate.** Could be a chapter of the partitions lesson; separate only if the lessons get too long.
- **Prereqs:** `aws.dynamodb-partitions-and-keys`.

### `aws.s3-performance-at-scale` — S3 request rates, prefixes, multipart and transfer
- **Why:** S3 supports ≥3,500 PUT/COPY/POST/DELETE and 5,500 GET/HEAD requests/s **per partitioned prefix** (since July 2018; previously a random-prefix hashing recommendation). Data-lake and DE interviews ask about it.
- **Probes:** S3 auto-partitions prefixes as load grows (503 SlowDown during scale-up); multipart and byte-range parallel GETs; Transfer Acceleration; small-files problem for analytics; S3 Express One Zone (Nov 2023) for single-digit-ms latency.
- **Misconceptions:** "you still need random hash prefixes" (outdated since 2018; it can still help with extreme sudden bursts).
- **Animation:** A prefix partition splitting under load, with 503s during the transition. **Moderate.**
- **Prereqs:** `aws.s3-data-model-consistency`.

### `aws.data-lake-athena-glue` — S3 data lake: Glue Catalog, Athena, partitioning and formats
- **Why (source-backed):** This is the core AWS data-engineering stack: Glue Data Catalog shared by Athena, EMR, Redshift Spectrum and Glue jobs; S3 raw → Glue/EMR → partitioned Parquet → Athena/Redshift. Athena is priced per TB scanned, so partitioning and columnar formats are the main cost lever.
- **Probes:** partition pruning and partition projection; Parquet/ORC vs CSV/JSON scanned bytes; small files and compaction; crawlers vs explicit DDL; Iceberg tables (Athena Iceberg, S3 Tables re:Invent 2024) for ACID/updates; Lake Formation permissions.
- **Misconceptions:** "Athena is free for small queries" (10 MB minimum per query); "crawlers should run on every load".
- **Animation:** A query `WHERE dt='2026-11-28'` prunes folders, and a column projection reads only 2 of 40 columns (a bytes-scanned meter drops from 1 TB to 5 GB). **Animation-worthy.**
- **Prereqs:** `aws.s3-performance-at-scale`.

### `aws.redshift-architecture` — Redshift: MPP, distribution and sort keys, RA3/Serverless
- **Why:** This is the warehouse for DE and analytics roles; "Redshift vs Athena" is a frequent question (AWS's guidance: many joins on large structured data favour Redshift).
- **Probes:** leader/compute nodes and slices; distribution styles (KEY/ALL/EVEN/AUTO) and shuffle avoidance; sort keys and zone maps; RA3 managed storage (compute/storage separation); Serverless; Spectrum; concurrency scaling; COPY from S3; VACUUM/ANALYZE (mostly automatic now).
- **Misconceptions:** "Redshift is just Postgres" (columnar MPP); "use it for OLTP".
- **Animation:** A join with mismatched DISTKEY shuffles rows across nodes, while co-located keys join locally. **Animation-worthy.**
- **Prereqs:** `aws.data-lake-athena-glue`.

### `aws.glue-vs-emr-processing` — Spark on AWS: Glue vs EMR (EC2/EKS/Serverless)
- **Why (source-backed):** "When would you use EMR over Glue?" is a known DE interview question.
- **Probes:** Glue = serverless Spark with DPUs, job bookmarks and catalog integration; EMR = full control (Spark/Hive/Trino/Flink, Spot task nodes, custom versions), EMR Serverless; cost at sustained load; startup latency.
- **Misconceptions:** "Glue is a different engine" (it is managed Spark).
- **Animation:** **Text + decision table.** Short. (Spark internals belong in the `data-engineering` domain, not here.)
- **Prereqs:** `aws.data-lake-athena-glue`.

### `aws.observability-cloudwatch-cloudtrail` — CloudWatch metrics/logs/alarms vs CloudTrail vs X-Ray
- **Why:** This answers "how would you debug or audit X" and is a common cost surprise (CloudWatch Logs ingestion, custom metrics, high-cardinality EMF).
- **Probes:** metric resolution and alarms (composite, anomaly detection); log ingestion vs storage cost; Logs Insights; CloudTrail management vs data events (data events cost extra); organisation trails; X-Ray/OpenTelemetry tracing; VPC Flow Logs.
- **Misconceptions:** "CloudTrail logs S3 object reads by default" (data events are off by default).
- **Animation:** Low. **Text + question.**
- **Prereqs:** `aws.iam-roles-and-sts`.

### `aws.elasticache-caching` — ElastiCache/Valkey/Redis and DAX: caching patterns on AWS
- **Why:** Caching is a system-design staple. The AWS-specific angle covers cluster mode, Multi-AZ failover, DAX for DynamoDB, and Valkey (the Redis fork, supported by ElastiCache since Oct 2024, at a lower price).
- **Probes:** cache-aside vs write-through on AWS; DAX consistency (eventual only); serverless ElastiCache; eviction and hot keys.
- **Misconceptions:** "DAX helps write-heavy workloads".
- **Animation:** Mostly belongs in `system-design` (cache-aside). Here only a **short AWS-specific lesson** or fold into questions. Avoid duplicating system-design content.
- **Prereqs:** `aws.dynamodb-partitions-and-keys`.

### `aws.secrets-and-config` — Secrets Manager vs SSM Parameter Store, and no long-lived keys
- **Why:** This is a frequent interview hygiene question with real breaches behind it (keys committed to git).
- **Probes:** rotation (Secrets Manager Lambda rotation, RDS integration) vs Parameter Store SecureString (cheaper, no built-in rotation); caching secrets in Lambda; IAM roles over keys; OIDC for CI.
- **Animation:** Low. **Text + question.** Short lesson or merge into `aws.iam-roles-and-sts` follow-up cards.
- **Prereqs:** `aws.iam-roles-and-sts`, `aws.kms-envelope-encryption`.

---

### `aws.aurora-storage-architecture` — Aurora: log-structured shared storage and quorums
- **Review:** **[judgment → revised: moved Tier 1 → Tier 2. Aurora internals (quorum, redo-only shipping) are a senior-DB deep dive; at 20–50 LPA the asked question is "Aurora vs RDS" (covered in `aws.rds-ha-and-read-replicas`). Keep as an optional deep-dive lesson, no longer a flagship.]**
- **Why (source-backed):** The Aurora SIGMOD'17/'18 papers and AWS's "under the hood" blogs describe 10 GB segments × 6 copies across 3 AZs, **write quorum 4/6, read quorum 3/6**, survival of AZ+1, and "only log records are shipped; storage materialises pages". It is a favourite deep-dive for senior backend and DB roles and explains why Aurora replicas have ms-level lag and fast failover.
- **Probes:** why shipping redo log only reduces network I/O; replicas share storage (up to 15, no replication of data pages, just cache invalidation from the log stream); failover ~30 s or less; Aurora vs RDS cost model (I/O-Optimized since May 2023 vs standard per-I/O pricing); Serverless v2; Global Database (storage-level cross-region replication, typically <1 s); Aurora DSQL (announced re:Invent 2024, GA 2025 — **Verified**) as a contrast.
- **Misconceptions:** "Aurora is just managed MySQL/Postgres" (the storage layer is entirely different); "6 copies = 6× storage bill" (you pay for logical storage); "Aurora replicas use binlog replication".
- **Animation:** A writer emits log records to 6 storage nodes across 3 AZs and commits when 4 acks arrive. Knock out an AZ: writes continue (4 of the remaining 4). Knock out one more: reads still work (3/6) while repair re-replicates segments. Replicas read the same volume. **Highly animation-worthy.**
- **Prereqs:** `aws.rds-ha-and-read-replicas`.

### `aws.s3-storage-classes-lifecycle` — Storage classes, lifecycle and cost trade-offs
- **Review:** **[judgment → revised: moved Tier 1 → Tier 2. Table/decision content, not a mechanism; CONCEPT_PRIORITIES already lists it question-only. Author as short text + recall.]**
- **Why:** This heavily tested area (Cost and Performance domains) is also real money. One lesson covering the decision, rather than one lesson per class.
- **Probes:** Standard / Intelligent-Tiering / Standard-IA / One Zone-IA / Glacier Instant Retrieval / Glacier Flexible / Deep Archive / Express One Zone; minimum storage durations and minimum billable object size (128 KB for IA classes); retrieval fees; Intelligent-Tiering monitoring fee per object; lifecycle transitions (and the per-request transition cost for millions of tiny objects); durability (11 nines) vs availability SLA.
- **Misconceptions:** "Glacier is always cheapest" (retrieval plus minimum-duration charges can dominate); "IA is cheaper for small objects" (the 128 KB minimum billing makes it worse); "One Zone-IA has lower durability" (the durability design is the same within the AZ, but data is lost if the AZ is lost).
- **Animation:** Mostly a **decision table plus cost curves** ("access frequency vs total monthly cost" lines crossing). A short stepped chart is fine; a full multi-chapter animation is not warranted. Make it a short lesson (~4–5 min) with strong recall cards.
- **Prereqs:** `aws.s3-data-model-consistency`.

### `aws.messaging-choice` — SQS vs SNS vs EventBridge vs Kinesis (and MSK)
- **Review:** **[judgment → revised: moved Tier 1 → Tier 2 (text + question item). §2 makes `sd.message-queues-vs-logs` the owner of queue-vs-log; keep only the AWS service-selection angle and the `aws.q.choose-messaging-service` question.]**
- **Why:** This is consistently among the top AWS design questions (source-backed by multiple decision guides). It tests whether you understand queue vs pub/sub vs router vs log.
- **Probes:** queue (work distribution, one consumer per message) vs topic fan-out (SNS → SQS per subscriber) vs event bus (content-based rules, many AWS sources, schema registry, archive and replay, Pipes, Scheduler) vs log/stream (Kinesis or MSK: ordered per shard/partition, replayable, multiple independent consumers); ordering only per key or group; throughput and latency profiles; cost at scale; SNS FIFO (2020).
- **Misconceptions:** "EventBridge is just SNS" (rules match on content, there are many targets, at-least-once delivery, no ordering, higher latency); "Kinesis is a queue" (consumers track their own position and records aren't deleted on read); ordering guarantees don't survive a pipeline end to end unless every hop preserves the key.
- **Animation:** The same 6 events sent through four topologies side by side: a queue (each message to one worker), SNS fan-out (copies to N queues), EventBridge (rules route by `detail-type`), and Kinesis (an append-only log per shard with two consumers at different offsets, one rewinding). **Animation-worthy.** Was the hub lesson; now a text + question item (see Review).
- **Prereqs:** `aws.sqs-delivery-semantics`.

## 4. Tier 3 — Niche / optional (10)

| ID | Title | Why optional | Animation? |
|---|---|---|---|
| `aws.sagemaker-train-deploy` | SageMaker: training jobs, endpoints (real-time/serverless/async/batch), and when not to use it | Relevant to ML-eng roles. The rebrand to "SageMaker AI" plus Unified Studio (re:Invent 2024) means names churn; teach the shapes (managed training container from S3, endpoint autoscaling, multi-model endpoints). | Low–moderate (request path to endpoint variants) |
| `aws.bedrock-overview` | Bedrock: managed foundation models, provisioned throughput, KB/RAG on AWS | Asked in GenAI-adjacent roles. Overlaps the `genai` domain, so keep it thin. | Low |
| `aws.dynamodb-global-tables` | Multi-region active-active with Global Tables | Senior design follow-up; conflict resolution (LWW) vs MRSC. | Moderate |
| `aws.aurora-serverless-and-dsql` | Aurora Serverless v2 scaling (ACUs) and Aurora DSQL | Newer options; asked rarely but rising. | Low |
| `aws.lake-formation-governance` | Lake Formation permissions and data-lake governance | DE-platform roles only. | Low |
| `aws.cloudfront-edge-compute` | CloudFront Functions vs Lambda@Edge | Niche; can be a section in `aws.cloudfront-caching`. | Low |
| `aws.nitro-and-instance-families` | Nitro system, instance families and Graviton | Good "why" story (offloaded virtualisation); otherwise trivia. | Moderate (one chapter) |
| `aws.service-quotas-and-throttling` | API throttling, quotas, exponential backoff with jitter | Real production pain (`ThrottlingException`), and the AWS Builders' Library has a classic article on it. Overlaps system-design retries. | Moderate |
| `aws.waf-shield-ddos` | WAF rules, Shield Standard/Advanced and edge protection | Security-role niche. | Low |
| `aws.cognito-auth` | Cognito user pools vs identity pools | Commonly confused, moderately asked for full-stack roles. | Low (text + question) |

---

## 5. Fluff / skip list

- **One lesson per AWS service** (the ~240-service catalog): breadth without mechanism. Cover services only where they carry a transferable idea.
- **Snowball / Snowmobile / Storage Gateway variants:** cert trivia. One recall card at most ("offline bulk transfer"). Snowmobile was retired in 2024.
- **OpsWorks, Cloud9, CodeCommit, QLDB, Elastic Transcoder:** OpsWorks reached EOL May 2024; Cloud9 and CodeCommit closed to new customers July 2024; QLDB was discontinued (EOL mid-2025). Don't teach dead or legacy services.
- **Classic Load Balancer:** legacy; one line in the ELB lesson.
- **Mechanical Turk, Ground Station, Braket, IoT catalog, Outposts/Wavelength/Local Zones:** almost never asked outside niche roles (cert reports call these "zero questions").
- **AI "API catalog" services (Rekognition, Comprehend, Polly, Translate, Textract...):** memorising "which service does X" is cert trivia; one matching-style question set is enough.
- **Elastic Beanstalk, Lightsail, Amplify Hosting deep dives:** convenience wrappers; no new mechanism.
- **Exact prices and limits as memorisation targets:** they change (NAT, IPv4, DynamoDB on-demand all changed recently). Teach orders of magnitude and *where* the cost comes from; keep numbers in `notes` with dates.
- **Instance-type letter mnemonics (c/m/r/i/g/p...):** trivia; one recall card inside the compute-choice lesson.
- **Shield Advanced pricing, Trusted Advisor check lists, Support plan tiers, Artifact/Audit Manager:** cert-only.
- **Kinesis Data Analytics:** renamed to Managed Service for Apache Flink (2023). Teach Flink in data-engineering instead.
- **CloudFormation vs CDK vs Terraform syntax:** IaC concepts belong in a devops/system-design lesson; AWS-specific syntax is not concept-worthy.
- **Glacier Vault Lock, S3 Object Lock retention modes minutiae:** one compliance recall card.

---

## 6. Interview question seeds (`aws.q.*`)

1. `aws.q.admin-gets-access-denied`: "A user with AdministratorAccess gets AccessDenied on `s3:GetObject`. List every layer that could cause this and how you'd find out." (SCP/RCP, bucket policy explicit deny, Block Public Access is irrelevant, KMS key policy, permission boundary, session policy, VPCE condition, the object owned by another account.)
2. `aws.q.private-subnet-cant-reach-internet`: "An instance in a private subnet can't reach `pypi.org`. Walk the path." (route table → NAT in a public subnet → its route to the IGW → SG egress → NACL ephemeral ports → DNS.)
3. `aws.q.nat-bill-spike`: "Your NAT gateway line jumped to $8k/month. Diagnose and fix it." (S3/ECR traffic → gateway/interface endpoints; cross-AZ NAT; Flow Logs; CloudFront.)
4. `aws.q.cross-account-s3-access`: "Service in account A must read a bucket in account B encrypted with SSE-KMS. What policies are needed?" (identity policy in A, bucket policy in B, KMS key policy/grant in B, or AssumeRole into B.)
5. `aws.q.dynamodb-hot-partition`: "Writes to one tenant throttle even though table capacity is 20% used. Why, and what do you do?" (per-partition 1,000 WCU, write sharding, GSI back-pressure check.)
6. `aws.q.model-ecommerce-in-dynamodb`: "Model customers, orders and order items in DynamoDB for these 6 access patterns." (PK/SK design, inverted GSI, sparse index.)
7. `aws.q.gsi-throttles-base-table`: "Base-table writes fail with an exception naming a GSI. Explain."
8. `aws.q.sqs-duplicate-processing`: "Customers are charged twice by an SQS + Lambda worker. Find the causes." (visibility timeout < processing time, whole-batch retry without partial batch response, at-least-once delivery, missing idempotency key.)
9. `aws.q.choose-messaging-service`: "Order events must reach billing, email and analytics; analytics needs replay. Which services and why?"
10. `aws.q.lambda-db-connection-storm`: "A Lambda spike exhausts Postgres connections. Fix it." (RDS Proxy, reserved concurrency, SQS buffering with max concurrency, connection reuse outside the handler.)
11. `aws.q.lambda-cold-start-latency`: "p99 latency spikes on a Java Lambda API. Options and trade-offs?" (SnapStart, provisioned concurrency, memory/CPU, package size, init-code work, INIT billing since Aug 2025.)
12. `aws.q.s3-consistency-today`: "Is S3 eventually consistent? What about LIST after PUT, and two concurrent writers?" (strong since Dec 2020; LWW; conditional writes for CAS.)
13. `aws.q.design-ha-web-app`: "Design a 3-tier web app that survives an AZ loss. Then estimate where the cost goes." (ALB, multi-AZ ASG, NAT per AZ vs cost, RDS Multi-AZ/Aurora, CloudFront.)
14. `aws.q.rds-multi-az-vs-replica`: "Your read-heavy app is slow and you need HA. Multi-AZ or read replicas, or both? What can go wrong with replica reads?"
15. `aws.q.athena-query-cost`: "An Athena query scans 2 TB daily and costs too much. Fix it without changing results." (Parquet, partitioning/projection, compaction, column pruning, CTAS.)

---

## 7. Sources consulted

_Note: docs.aws.amazon.com could not be fetched directly in this sandbox (network allowlist). AWS-doc facts below come from search-result extracts of those pages plus prior knowledge. Web search budget was exhausted after ~24 searches, so the DynamoDB Nov-2024 price cut, the SQS 1 MiB payload increase and the API Gateway timeout change are from memory and flagged "verify" above._

- https://docs.aws.amazon.com/aws-certification/latest/examguides/solutions-architect-associate-03.html — SAA-C03 official guide; the 30/26/24/20 domain weights are confirmed via secondary sites.
- https://docs.aws.amazon.com/IAM/latest/UserGuide/AccessPolicyLanguage_EvaluationLogic.html — IAM evaluation: explicit deny, SCP/RCP first, the boundary/session intersection, role vs session resource-policy nuance.
- https://cloudsecurityalliance.org/blog/2022/11/21/diving-deeply-into-iam-policy-evaluation-highlights-from-aws-re-inforce-iam433 — re:Inforce IAM433 deep-dive summary.
- https://builder.aws.com/content/3Kae1dSb8S2JRYCwg8yqKlWjT3G/why-your-iam-allow-isnt-working-a-hands-on-lab-in-policy-evaluation — the "guardrails never grant" framing.
- https://aws.amazon.com/blogs/security/how-to-use-trust-policies-with-iam-roles — trust policies, same-account principal nuance.
- https://dev.to/kanywst/why-aws-iam-is-so-hard-58bp — practitioner confusion: trust vs permission failure symptoms.
- https://encore.dev/articles/aws-nat-gateway-cost — NAT processing $0.045/GB stacked on transfer.
- https://new.geocod.io/code-and-coordinates/2025-11-18-the-1000-aws-mistake — NAT post-mortem: S3 traffic via NAT, fixed with a gateway endpoint; Cost Anomaly Detection.
- https://dev.to/muskan_8abedcc7e12/the-complete-guide-to-cloud-networking-costs-vpcs-nat-gateways-data-transfer-1oh6 — cross-AZ NAT routing; ~$36k/yr savings example.
- https://dev.to/techresolve/solved-why-nat-gateway-is-so-expensive-522o — the $9k surprise NAT bill story.
- https://www.lastweekinaws.com/blog/aws-cross-az-data-transfer-costs-more-than-aws-says — Corey Quinn: cross-AZ is effectively 2¢/GB.
- https://www.lastweekinaws.com/blog/the-aws-managed-nat-gateway-is-unpleasant-and-not-recommended/ — NAT cost critique.
- https://aws.amazon.com/blogs/architecture/overview-of-data-transfer-costs-for-common-architectures/ — AWS's own data-transfer cost diagrams.
- https://aws.amazon.com/blogs/aws/new-aws-public-ipv4-address-charge-public-ip-insights — public IPv4 $0.005/hr from Feb 1 2024.
- https://aws.amazon.com/about-aws/whats-new/2020/12/amazon-s3-now-delivers-strong-read-after-write-consistency-automatically-for-all-applications — S3 strong consistency (Dec 2020).
- https://www.infoq.com/news/2020/12/aws-s3-strong-consistency — S3 consistency context (S3Guard/EMRFS no longer needed).
- https://aws.amazon.com/about-aws/whats-new/2024/11/amazon-s3-functionality-conditional-writes — S3 If-Match conditional writes (Nov 2024).
- https://simonwillison.net/b/8329 — S3 If-None-Match (Aug 2024) and leader-election use.
- https://aws.amazon.com/blogs/storage/building-multi-writer-applications-on-amazon-s3-using-native-controls — S3 CAS pattern (412 on conflict).
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/burst-adaptive-capacity.html — per-partition 3,000 RCU / 1,000 WCU; adaptive capacity; isolating a hot item.
- https://aws.amazon.com/blogs/database/part-3-scaling-dynamodb-how-partitions-hot-keys-and-split-for-heat-impact-performance — split for heat.
- https://aws.amazon.com/blogs/database/how-amazon-dynamodb-adaptive-capacity-accommodates-uneven-data-access-patterns-or-why-what-you-know-about-dynamodb-might-be-outdated — outdated DynamoDB beliefs.
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/gsi-throttling.html — GSI write back-pressure throttles base-table writes.
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/LSI — the 10 GB item-collection limit with LSIs.
- https://aws.amazon.com/dynamodb/resources/reinvent-2019-advanced-design-patterns — Rick Houlihan DAT403.
- https://www.jeremydaly.com/takeaways-from-dynamodb-deep-dive-advanced-design-patterns-dat403/ — DAT403 takeaways (23 access patterns / 3 GSIs).
- https://aws.amazon.com/blogs/database/single-table-vs-multi-table-design-in-amazon-dynamodb — AWS hedging on single-table design.
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-adjacency-graphs.md — the adjacency-list pattern.
- https://aws.amazon.com/blogs/compute/aws-lambda-standardizes-billing-for-init-phase — INIT billing from Aug 1 2025; SnapStart.
- https://docs.aws.amazon.com/lambda/latest/dg/scaling-behavior.html (via search extracts) — 1,000 environments / 10 s per function; no banking; 1,000 default account concurrency.
- https://aws.amazon.com/blogs/aws/aws-lambda-functions-now-scale-12-times-faster-when-handling-high-volume-requests/ — Nov 2023 scaling change.
- https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html — reserved vs provisioned concurrency.
- https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html — Lambda+SQS visibility, batching.
- https://aws.amazon.com/about-aws/whats-new/2021/11/aws-lambda-partial-batch-response-sqs-event-source — partial batch response (Nov 2021).
- https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html — SQS error handling; FIFO stop-on-first-failure.
- https://cloudonaut.io/versus/messaging/sqs-fifo-vs-kinesis-data-streams/ — SQS FIFO vs Kinesis comparison.
- https://builder.aws.com/content/3LycjvsVObueobQb6GlrG1GKX2M/messaging-vs-streaming-on-aws — messaging vs streaming framing.
- https://hidekazu-konishi.com/entry/aws_messaging_and_event_routing_decision_guide.html — SQS/SNS/EventBridge/Kinesis decision guide.
- https://hidekazu-konishi.com/entry/ordering_guarantees_by_service_on_aws.html — end-to-end ordering caveat.
- https://aws.amazon.com/blogs/database/amazon-aurora-under-the-hood-quorum-and-correlated-failure — Aurora 6 copies / 3 AZs / 4-of-6 write / 3-of-6 read; AZ+1.
- https://www.cs.purdue.edu/homes/bb/cs542-20Spr/readings/impl/sigmod-18-amazon-aurora-avoiding-consensus.pdf — the Aurora SIGMOD'18 paper.
- https://aws.amazon.com/blogs/database/introducing-the-aurora-storage-engine — log-records-only writes; page materialisation at storage.
- https://aws.amazon.com/about-aws/whats-new/2022/08/amazon-cloudfront-origin-access-control — OAC launch (Aug 2022).
- https://aws.amazon.com/blogs/networking-and-content-delivery/amazon-cloudfront-introduces-origin-access-control-oac — OAC vs OAI, migration.
- https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-checks-overview.html — ELB health checks are not used for ASG replacement by default.
- https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-default-instance-warmup.html — default instance warm-up.
- https://docs.aws.amazon.com/autoscaling/ec2/userguide/lifecycle-hooks.html — lifecycle hooks; termination hooks are best-effort.
- https://builder.aws.com/content/3KuEfiozdth5Sbv9LaamEol7pRh/security-groups-vs-network-acls-what-actually-happens-to-a-packet — SG vs NACL packet walk.
- https://repost.aws/questions/QUuueXAi20QuisbkOhinnbzQ/aws-nlb-security-group and https://medium.com/awesome-cloud/aws-difference-between-application-load-balancer-and-network-load-balancer-cb8b6cd296a4 — NLB SG support (Aug 2023) vs older answers.
- https://docs.aws.amazon.com/athena/latest/ug/when-should-i-use-ate.html — Athena vs Redshift vs EMR guidance.
- https://aws.amazon.com/compare/emr-and-glue/ — EMR vs Glue.
- https://dev.to/gowthampotureddi/aws-data-engineering-glue-emr-athena-kinesis-end-to-end-guide-4hb2 — DE reference architecture; Glue Catalog as shared metastore.
- https://www.secondtalent.com/interview-guide/aws/ — interview prompts: ECS/Fargate/EKS choice, NAT cost, subnet space, SG rules.
- https://www.teamblind.com/post/failed-aws-sr-solutions-architect-tech-phone-interview-questions-list-3mqa3fxl — Blind: SA phone-screen question list (title/snippet only).
- https://www.glassdoor.com/Interview/Amazon-Interview-E6036-RVW87473671.htm — Glassdoor: AWS loop format (LP-heavy, LC-medium, deep dives); backend take-home with SNS.
- https://www.datacamp.com/blog/cloud-engineer-interview-questions and https://cloudwebschool.com/docs/career/interview-prep/cloud-engineer-interview-questions/ — VPC CIDR planning, least-privilege IAM prompts.
- https://dev.to/escanut/i-passed-aws-saa-c03-heres-what-actually-mattered-4n6n — SAA-C03 experience: storage/DB heavy; Snowball/OpsWorks/MTurk low-yield.
- https://dev.to/nerdexam/aws-certified-solutions-architect-associate-saa-c03-whats-actually-tested-11gh — claims IAM+VPC ~35% (unverified).
- https://wblinks.com/notes/aws-tips-i-wish-id-known-before-i-started/ — classic HN-front-page AWS tips (billing alerts, roles).
- https://news.ycombinator.com/item?id=8366406 — HN thread: runaway bills, hidden bandwidth costs (2014; dated).
