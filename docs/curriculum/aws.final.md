# AWS (`aws`) — FINAL curriculum

## Audience & scope
- Serves a complete cloud beginner (fresher, bootcamp grad, or backend dev new to AWS) who must reach interview-ready on the classic "X vs Y" questions, plus a 2-4 yr engineer facing system-design-flavoured AWS rounds. A small A tier (10) holds the highest-value senior topics.
- Teaches mechanisms and mental models (what a service is for, how it behaves, how it fails), never console click-paths, CLI flags or exact pricing figures.
- Covers: global infra, IAM, EC2, EBS/EFS/S3, VPC, RDS/Aurora/DynamoDB/ElastiCache, Lambda, SQS/SNS/EventBridge/Kinesis, CloudFront/Route 53, ELB/ASG, CloudWatch/CloudTrail/KMS, containers and IaC, data/ML services at interview level.
- Not duplicated here (owned elsewhere, referenced as prerequisites): DNS and CIDR/subnet maths and NAT theory (`cs.*`), OLTP vs OLAP and SQL vs NoSQL (`sql.*`), data lake / Parquet / ETL concepts (`de.*`), scaling/CAP/caching theory (system-design).
- `content/aws` has only `domain.json`: every "maps to existing" is —. Suggest lowering `softTarget.concepts` from 500 to ~120.

## Learning path
- M1 Cloud & global infrastructure: what the cloud is, regions, AZs, shared responsibility, accounts.
- M2 IAM: users, roles, policies, evaluation, least privilege.
- M3 Compute with EC2: instances, types, pricing, AMIs.
- M4 Storage: block vs file vs object; EBS, EFS, S3.
- M5 Networking with VPC: subnets, routing, security groups vs NACLs, connectivity, design.
- M6 Databases: RDS, Aurora, DynamoDB, ElastiCache, choosing a store.
- M7 Serverless & Lambda: functions, triggers, cold starts, API Gateway, Step Functions.
- M8 Messaging & integration: queues, topics, streams, event buses.
- M9 Edge & DNS: Route 53, CloudFront.
- M10 Scaling & load balancing: ELB, Auto Scaling, high availability.
- M11 Monitoring, security & governance: CloudWatch, CloudTrail, KMS, secrets.
- M12 Containers & delivery: ECS/EKS/Fargate, IaC, CI/CD.
- M13 Data & analytics services: S3 data lake, Glue, Athena, Redshift, Firehose.
- M14 ML services: SageMaker, managed AI APIs, Bedrock.
- M15 Architecture & cost: Well-Architected, DR, cost, reference designs, multi-region.

Question level tags: F = fresher, M = mid, S = senior.

## Concepts
Columns: id | title | lvl | prereqs | anim (always yes) | question seeds | maps to existing (all —) | animation idea (ends with size tag S/M/L).

### M1 Cloud & global infrastructure
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.what-is-cloud | What cloud computing is (IaaS/PaaS/SaaS) | B | — | yes | What is cloud computing? (F); IaaS vs PaaS vs SaaS with AWS examples? (F) | — | Renting vs owning: a data-centre room shrinks into a pay-per-use tap; IaaS/PaaS/SaaS layers shown as who-manages-what stack [M] |
| aws.pay-as-you-go | Pay-as-you-go and elasticity | B | aws.what-is-cloud | yes | Why is cloud cheaper for spiky workloads? (F); Scalability vs elasticity? (F) | — | Spiky traffic curve: fixed servers waste idle capacity, elastic capacity follows the curve and the bill follows usage [M] |
| aws.region | Regions | B | aws.what-is-cloud | yes | What is an AWS Region and how do you pick one? (F) | — | World map with regions lighting up; a user picks the closest region and latency and law constraints shown [S] |
| aws.availability-zone | Availability Zones (and edge locations) | B | aws.region | yes | What is an AZ and why deploy across several? (F); Region vs AZ vs edge location? (F) | — | A region zooms into three AZ buildings; one goes dark and the app in the other two survives [M] |
| aws.edge-location | Edge locations and the global network | B | aws.availability-zone | yes | Region vs AZ vs edge location? (F) | — | Three nested map levels: region, AZ clusters, many small edge dots near users [S] |
| aws.global-vs-regional | Global, regional and AZ-scoped services | B | aws.availability-zone | yes | Which AWS services are global, regional or AZ-scoped? (F) | — | Service icons dropped onto three zones of a map: global, region, AZ [S] |
| aws.free-tier-and-accounts | Creating an account, free tier and billing alerts | B | aws.what-is-cloud | yes | How do you avoid a surprise bill on a new account? (F) | — | Usage meter climbing past free-tier line triggering a budget alert [S] |
| aws.shared-responsibility | Shared responsibility model | B | aws.what-is-cloud | yes | Who secures what in AWS? (F); Is patching RDS your job? (M) | — | A stack split by a line: AWS secures below it, you secure above it, with the line moving per service [S] |
| aws.api-access-and-arn | Console, CLI, SDK, and ARNs | B | aws.what-is-cloud | yes | What ways are there to interact with AWS? (F); What is an ARN? (F) | — | Console, CLI and SDK all calling the same API; an ARN string is split into its labelled parts [S] |
| aws.organizations-accounts | Multiple accounts and AWS Organizations | I | aws.shared-responsibility | yes | Why use multiple AWS accounts? (F); What is AWS Organizations? (M) | — | Accounts as walled rooms in an org tree; a guardrail applied to the tree flows down [M] |

### M2 IAM
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.iam-overview | IAM: identity and access management | B | aws.shared-responsibility | yes | What is IAM? (F); Is IAM global or regional? (F) | — | Request to AWS passes an authenticate-then-authorize gate showing who and what is allowed [S] |
| aws.iam-user-group | IAM users, groups and credentials | B | aws.iam-overview | yes | IAM user vs group? (F); Access keys vs password? (F) | — | Users dropped into a group inherit its permissions; credentials types shown [S] |
| aws.iam-policy | IAM policies (JSON allow/deny) | B | aws.iam-user-group | yes | What does an IAM policy contain? (F); Explicit deny vs implicit deny? (M) | — | A JSON policy read statement by statement; a request matches Allow, Deny or nothing [M] |
| aws.iam-role | IAM roles and temporary credentials (incl. roles for EC2) | B | aws.iam-policy | yes | IAM role vs user? (F); Why give an EC2 instance a role instead of access keys? (F) | — | An EC2 instance assumes a role and receives short-lived keys that expire, instead of baked-in keys [M] |
| aws.root-user | The root user and why not to use it | B | aws.iam-user-group | yes | Why not use the root account day to day? (F) | — | Root key as a master key locked away; daily work done with a limited key [S] |
| aws.mfa | MFA (multi-factor authentication) | B | aws.iam-user-group | yes | What is MFA and how do you secure the root account? (F) | — | Password alone is stolen and fails at the second factor prompt [S] |
| aws.least-privilege | Least privilege | B | aws.iam-policy | yes | What is least privilege? (F) | — | Broad s3:* policy shrinks to one bucket and one action while the app still works [S] |
| aws.identity-vs-resource-policy | Identity-based vs resource-based policies | I | aws.iam-policy | yes | What is a bucket policy and how does it differ from an IAM policy? (F); Identity vs resource policy? (M) | — | Same S3 request evaluated with permission attached to the user vs to the bucket [S] |
| aws.trust-policy-assume-role | Trust policies and assuming a role (STS) | I | aws.iam-role | yes | What is a trust policy? (F); How does cross-account access work? (M) | — | Account B calls STS to assume a role in account A, trust policy checked, temporary credentials returned [M] |
| aws.iam-policy-evaluation | How a request is evaluated (explicit deny, allow, boundaries) | A | aws.identity-vs-resource-policy, aws.trust-policy-assume-role | yes | What wins: allow or deny? (M); How do identity, resource and boundary policies combine? (S) | — | Flowchart lights up as a request passes explicit deny, boundary, allow checks to a verdict [L] |
| aws.sso-federation | Federation, IAM Identity Center and Cognito | I | aws.iam-role | yes | Cognito vs IAM Identity Center vs IAM users? (F) | — | Employee logs in with company identity and receives temporary role; app users sign in via Cognito [M] |

### M3 Compute with EC2
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.ec2-overview | EC2: virtual servers in the cloud | B | aws.availability-zone | yes | What is EC2? (F); Is EC2 IaaS or PaaS? (F) | — | Pick a size and an image and a virtual server boots inside an AZ [S] |
| aws.ami | AMIs (machine images) | B | aws.ec2-overview | yes | What is an AMI? (F); How do you replicate a configured server? (F) | — | A configured server is imaged into an AMI, then three identical copies launch [S] |
| aws.instance-types | Instance families and sizing | B | aws.ec2-overview | yes | What do t3 / c5 / r5 / m5 families mean? (F); How do you pick an instance type? (M) | — | Family cards (general, compute, memory) with CPU and RAM bars as the size grows [S] |
| aws.ec2-lifecycle | Instance states: stop, terminate, hibernate | B | aws.ec2-overview | yes | Stop vs terminate? (F); What happens to data on stop? (F) | — | State diagram of an instance: running, stopped, terminated, with attached disk data surviving or vanishing [M] |
| aws.ec2-pricing | On-Demand, Reserved, Spot, Savings Plans | B | aws.ec2-overview | yes | On-Demand vs Reserved vs Spot? (F); When is Spot a bad idea? (M) | — | Timeline bars: On-Demand flexible, Reserved committed discount, Spot cheap but interruptible with a reclaim event [M] |
| aws.user-data | User data and bootstrapping | B | aws.ec2-overview | yes | What is user data? (F) | — | A boot script runs once at first launch and the server comes up configured [S] |
| aws.instance-profile | Instance profiles (how an EC2 gets its role) | B | aws.iam-role, aws.ec2-overview | yes | How does an EC2 instance get permissions without keys? (F) | — | Role wrapped in an instance profile attached to the instance; app SDK fetches temp keys from it [S] |
| aws.ec2-access-and-ips | Key pairs, SSH, public IP vs Elastic IP | B | aws.ec2-overview | yes | How do you SSH into an instance? (F); Public IP vs Elastic IP? (F) | — | Private key opens SSH to the public IP; stop-start changes the public IP but an Elastic IP stays [S] |
| aws.key-pairs-ssh | Key pairs and SSH access | B | aws.ec2-overview | yes | How do you SSH into an instance? (F) | — | Public key placed on the instance, private key on the laptop; handshake opens the shell [S] |
| aws.imds | Instance metadata and IMDSv2 | A | aws.instance-profile | yes | What is the instance metadata endpoint and why is IMDSv2 safer? (M) | — | App reads credentials from a link-local address; IMDSv2 requires a session token so a forged request fails [M] |
| aws.placement-groups | Placement groups | A | aws.ec2-overview | yes | Cluster vs spread placement? (M) | — | Instances packed on one rack (low latency) vs spread over racks (fault isolation) [S] |

### M4 Storage
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.block-file-object | Block vs file vs object storage | B | aws.what-is-cloud | yes | S3 vs EBS vs EFS? (F); Block vs object storage? (F) | — | One file stored three ways: raw blocks on a disk, shared folder, key-addressed object [M] |
| aws.ebs | EBS volumes, volume types and instance store | B | aws.block-file-object, aws.ec2-overview | yes | What is EBS? (F); EBS vs instance store? (F); gp3 vs io2? (M) | — | A volume attaches to an instance; instance store disappears when the instance stops, EBS persists [M] |
| aws.ebs-volume-types | EBS volume types (gp3, io2, HDD) | B | aws.ebs | yes | gp3 vs io2 vs HDD: when to pick each? (F) | — | Workload dials (IOPS vs throughput) picking which volume type fits [S] |
| aws.instance-store | Instance store (ephemeral disks) | B | aws.ebs | yes | EBS vs instance store? (F) | — | Instance stops: the instance-store disk empties while EBS survives [S] |
| aws.ebs-snapshot | EBS snapshots and backups | B | aws.ebs | yes | How do you back up an EBS volume? (F); Are snapshots incremental? (M) | — | Volume snapshots taken twice; second stores only changed blocks, then restores into a new volume [S] |
| aws.efs | EFS shared file system | B | aws.block-file-object | yes | What is EFS and when do you use it over EBS? (F) | — | Three instances in different AZs mount one shared folder and see the same file [S] |
| aws.s3-overview | S3 buckets, objects, keys and prefixes | B | aws.block-file-object | yes | What is S3? (F); Does S3 have folders? (F) | — | Objects uploaded under keys; the slash-separated key looks like folders but the bucket stays flat [M] |
| aws.s3-keys-prefixes | S3 keys, prefixes and the folder illusion | B | aws.s3-overview | yes | Does S3 have folders? (F) | — | A key string with slashes is split in the console into fake folders while the storage stays flat [S] |
| aws.s3-storage-classes | S3 storage classes | B | aws.s3-overview | yes | Standard vs IA vs Glacier? (F); Intelligent-Tiering use? (M) | — | Data cools over time; slide it from Standard to IA to Glacier with cost and retrieval time changing [M] |
| aws.s3-lifecycle | S3 lifecycle rules | I | aws.s3-storage-classes | yes | How do you auto-archive old logs? (F) | — | A rule timeline: after 30 days transition, after 365 expire, objects move on the calendar [S] |
| aws.s3-versioning | S3 versioning and delete markers | B | aws.s3-overview | yes | What does versioning protect against? (F); What is MFA delete? (M) | — | Overwrite and delete an object; versions stack and a delete marker hides but does not destroy; restore previous [M] |
| aws.s3-replication | Cross-region and same-region replication | I | aws.s3-versioning | yes | Cross-region vs same-region replication? (F) | — | Object put in bucket A is copied asynchronously to bucket B in another region [S] |
| aws.s3-performance | Multipart upload and S3 performance | A | aws.s3-overview | yes | How do you upload a 50 GB file reliably? (M) | — | Big file split into parts uploaded in parallel and assembled; a failed part retries alone [M] |
| aws.s3-durability | S3 durability vs availability and consistency | I | aws.s3-overview, aws.availability-zone | yes | What does "11 nines" mean? (F); Durability vs availability? (M) | — | One object copied across three AZs; a disk failure heals silently while an outage lowers availability only [M] |
| aws.s3-access-control | Bucket policies, ACLs, Block Public Access | B | aws.s3-overview, aws.identity-vs-resource-policy | yes | How do you make a bucket private? (F); Bucket policy vs ACL? (M) | — | Layered gates: Block Public Access, bucket policy, ACL; a request tries to read and is denied or allowed [M] |
| aws.s3-static-website | S3 static website hosting | B | aws.s3-access-control | yes | How do you host a static site on S3? (F) | — | Bucket with index.html served as a website endpoint [S] |
| aws.s3-presigned-url | Presigned URLs | I | aws.s3-access-control | yes | How do you share a private object temporarily? (F) | — | Server signs a link with an expiry; client downloads before it expires, fails after [S] |

### M5 Networking with VPC
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.vpc | VPC: your private network | B | aws.region, cs.subnets-and-cidr | yes | What is a VPC? (F); What does 10.0.0.0/16 mean? (F) | — | A private dotted network boundary drawn in a region with a CIDR range filling with address slots [M] |
| aws.cidr-in-vpc | Planning VPC CIDR ranges | I | aws.vpc, cs.subnets-and-cidr | yes | What does 10.0.0.0/16 mean and how many addresses fit? (F) | — | A /16 block sliced into /24 subnets with remaining space left for growth [S] |
| aws.subnet | Subnets (public vs private) | B | aws.vpc, aws.availability-zone | yes | Public vs private subnet? (F); Can a subnet span AZs? (F) | — | VPC carved into subnets pinned to AZs; resources placed into public and private ones [M] |
| aws.route-table | Route tables | B | aws.subnet | yes | What is a route table? (F) | — | A packet checks route rows top-down and takes the most specific match [S] |
| aws.internet-gateway | Internet gateway and what makes a subnet public | B | aws.route-table | yes | What makes a subnet public? (F); What does an internet gateway do? (F) | — | Adding a 0.0.0.0/0 route to the IGW flips a subnet from private to public [S] |
| aws.nat-gateway | NAT gateway | B | aws.internet-gateway, cs.nat | yes | NAT gateway vs internet gateway? (F); Why must it sit in a public subnet? (M) | — | Private instance sends a request out via NAT in the public subnet; replies return, inbound connections are blocked [M] |
| aws.security-group | Security groups | B | aws.subnet | yes | What is a security group? (F); Are SGs stateful? (F) | — | Packet arrives at an instance; the allow rule is matched and the reply flows back automatically (stateful) [M] |
| aws.nacl | Network ACLs | B | aws.security-group | yes | Security group vs NACL? (F); Stateful vs stateless? (F) | — | Packet crosses subnet boundary checked by numbered rules both ways; return traffic needs its own rule [M] |
| aws.vpc-peering | VPC peering | I | aws.vpc | yes | How do you connect two VPCs? (F); Is peering transitive? (M) | — | Two VPC boxes linked by a pipe; traffic A to B works, A to C through B is blocked (non-transitive) [S] |
| aws.vpc-endpoints | VPC endpoints (gateway and interface) | I | aws.internet-gateway, aws.s3-overview | yes | How can an instance reach S3 without the internet? (F); Gateway vs interface endpoint? (M) | — | Private instance reaches S3 over an internal path that never touches the internet [M] |
| aws.vpn-direct-connect | Site-to-site VPN and Direct Connect | I | aws.vpc | yes | VPN vs Direct Connect? (F) | — | Office to VPC via encrypted tunnel over internet vs a dedicated private line [S] |
| aws.vpc-design | Multi-AZ VPC design: public, private and database tiers | A | aws.nat-gateway, aws.nacl, aws.vpc-endpoints | yes | Design a VPC for a web app plus database. (M); How do you plan CIDR for growth and peering? (S) | — | Build a three-AZ VPC step by step: public, app, database subnets, NAT per AZ, endpoints [L] |
| aws.transit-gateway | Transit Gateway: hub-and-spoke connectivity | A | aws.vpc-peering, aws.vpn-direct-connect | yes | Peering vs Transit Gateway at 20 VPCs? (S) | — | Many VPCs wired in a mesh of peerings collapse into hub-and-spoke through one gateway [M] |
| aws.privatelink | PrivateLink | A | aws.vpc-endpoints | yes | How do you expose a service privately to other VPCs? (S) | — | A service in VPC A is exposed through an endpoint in VPC B with no peering or overlapping CIDR issue [M] |

### M6 Databases
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.rds | RDS: managed relational databases (vs DB on EC2) | B | aws.ec2-overview, aws.subnet | yes | What is RDS and which engines does it support? (F); Why RDS instead of MySQL on EC2? (F) | — | DIY database on EC2 with patching chores vs RDS where AWS handles backups and patches [M] |
| aws.rds-multi-az | RDS Multi-AZ | B | aws.rds | yes | What is Multi-AZ? (F); Multi-AZ vs read replica? (F) | — | Primary writes synchronously to a standby in another AZ; primary fails and DNS flips to standby [M] |
| aws.rds-read-replica | RDS read replicas | B | aws.rds | yes | When do you use read replicas? (F); Is replication sync or async? (M) | — | Reads fan out to async replicas; replica lags slightly behind the primary [M] |
| aws.rds-backups | RDS automated backups and snapshots | B | aws.rds | yes | RDS automated backups vs manual snapshots? (F) | — | Daily snapshot plus transaction logs allow point-in-time restore to a chosen second [M] |
| aws.aurora | Aurora architecture | I | aws.rds-multi-az, aws.rds-read-replica | yes | Aurora vs RDS? (F); Why is Aurora failover fast? (M) | — | Compute nodes over a shared six-copy storage volume across three AZs; failover promotes a replica fast [M] |
| aws.aurora-serverless-global | Aurora Serverless and Global Database | A | aws.aurora | yes | What is Aurora Global Database for? (S) | — | Capacity slider scales with load; a secondary region replicates storage with sub-second lag [M] |
| aws.dynamodb-overview | DynamoDB tables, items, attributes (vs RDS) | B | aws.rds, sql.sql-vs-nosql | yes | What is DynamoDB? (F); RDS vs DynamoDB? (F) | — | A table of flexible items looked up by key at constant speed vs a joined relational query [M] |
| aws.dynamodb-keys | Partition key and sort key | B | aws.dynamodb-overview | yes | Partition key vs sort key? (F); What is a hot partition? (M) | — | Partition key hashes an item to a partition; sort key orders items within it [M] |
| aws.dynamodb-query-scan | Query vs Scan | B | aws.dynamodb-keys | yes | Query vs Scan? (F) | — | Query jumps straight to one partition key; Scan walks every item and reads cost bars climb [S] |
| aws.dynamodb-capacity | On-demand vs provisioned capacity (RCU/WCU) | I | aws.dynamodb-keys | yes | On-demand vs provisioned capacity? (F) | — | Read/write unit meters: provisioned cap throttles at a spike, on-demand absorbs it [S] |
| aws.dynamodb-indexes | LSI and GSI | I | aws.dynamodb-query-scan | yes | GSI vs LSI? (F); When do you add a GSI? (M) | — | Same table viewed through a GSI with a different key, queried without a scan [M] |
| aws.dynamodb-partitions | How DynamoDB partitions data: hot keys and key design | A | aws.dynamodb-indexes, aws.dynamodb-capacity | yes | Why does a skewed partition key throttle you? (M); How do you design keys for an access pattern? (S) | — | One hot key saturates its partition while others idle; salting key spreads load [M] |
| aws.elasticache | ElastiCache (Redis, Memcached) | B | aws.rds | yes | Why add a cache? (F); Redis vs Memcached? (F) | — | App checks cache first, hits return fast, misses fetch from DB and fill cache [M] |
| aws.dynamodb-dax | DAX (DynamoDB cache) | A | aws.dynamodb-overview, aws.elasticache | yes | When would you put DAX in front of DynamoDB? (M) | — | Read-heavy key hits a microsecond cache in front of the table [S] |
| aws.db-choice-map | Picking a database service | I | aws.aurora, aws.dynamodb-overview, aws.elasticache | yes | Which AWS database suits graph, time-series or document data? (F); When would you choose DynamoDB over Aurora? (M) | — | Workload cards (graph, time-series, document, relational, cache) routed to matching AWS database [M] |

### M7 Serverless & Lambda
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.lambda-overview | Serverless and Lambda functions | B | aws.ec2-overview, aws.iam-role | yes | What is serverless? (F); What is Lambda and how is it billed? (F); EC2 vs Lambda? (F) | — | Always-on server idle most of the time vs Lambda running only when called and billed per ms [M] |
| aws.serverless-meaning | What serverless means | B | aws.what-is-cloud | yes | What does serverless mean? (F) | — | Servers still exist but vanish from your view: you only upload code [S] |
| aws.lambda-triggers | Event sources and invocation types | B | aws.lambda-overview | yes | Which services can trigger Lambda? (F); Sync vs async invocation? (M) | — | Events from S3, API, queue each invoke a function; sync waits, async returns immediately [M] |
| aws.dynamodb-streams | DynamoDB Streams | I | aws.dynamodb-overview, aws.lambda-triggers | yes | What are DynamoDB Streams used for? (F) | — | Item write emits a change record that triggers a Lambda [S] |
| aws.lambda-cold-start | Cold starts and execution environment reuse | I | aws.lambda-overview | yes | What is a cold start and how do you reduce it? (F) | — | First call spins up an environment (slow), the next calls reuse it (fast) on a timeline [M] |
| aws.lambda-limits-concurrency | Timeout, memory and concurrency | I | aws.lambda-overview | yes | What is the maximum Lambda duration? (F); Reserved vs provisioned concurrency? (M) | — | Concurrent requests fill concurrency slots; extra requests throttle; reserved vs provisioned compared [M] |
| aws.lambda-layers-versions | Lambda versions, aliases and layers | I | aws.lambda-overview | yes | What is a Lambda alias used for? (F) | — | Alias prod moves from v1 to v2 for a gradual shift; layer shared by two functions [S] |
| aws.rds-proxy | RDS Proxy and connection pooling | A | aws.rds, aws.lambda-overview | yes | Why does Lambda exhaust database connections? (M) | — | Thousands of Lambda connections funnel through a proxy pool of a few DB connections [M] |
| aws.lambda-in-vpc | Lambda in a VPC | I | aws.lambda-overview, aws.nat-gateway | yes | Why can't my VPC Lambda reach the internet? (F) | — | Lambda attached to a private subnet loses internet until a NAT is added [S] |
| aws.api-gateway | API Gateway | B | aws.lambda-overview | yes | What does API Gateway do? (F); REST vs HTTP API? (M) | — | HTTP request enters gateway, authorised and throttled, forwarded to Lambda, response returned [M] |
| aws.api-gateway-auth-throttling | API Gateway: auth, throttling and stages | I | aws.api-gateway, aws.iam-role | yes | How do you secure and rate-limit an API? (F) | — | Requests pass an authoriser and a rate limiter; excess gets 429 [S] |
| aws.step-functions | Step Functions | I | aws.lambda-triggers | yes | When do you use Step Functions instead of chaining Lambdas? (F) | — | A state machine runs steps with branch and retry vs a fragile chain of Lambdas [M] |
| aws.serverless-pattern | Reference design: S3 -> Lambda -> DynamoDB | I | aws.lambda-triggers, aws.dynamodb-overview, aws.s3-overview | yes | Design an image-upload thumbnailer. (F); How do you trigger code on an S3 upload? (F) | — | Image uploaded to S3 triggers Lambda that writes a thumbnail and a record to DynamoDB [M] |
| aws.s3-event-notifications | S3 event notifications | I | aws.s3-overview, aws.lambda-triggers | yes | How do you trigger code on an S3 upload? (F) | — | Upload fires an event to Lambda, SQS or SNS [S] |

### M8 Messaging & integration
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.decoupling | Why decouple with messages | B | aws.what-is-cloud | yes | Tight vs loose coupling? (F) | — | Tightly chained services crash together; a queue between them absorbs the failure [M] |
| aws.sqs | SQS queues | B | aws.decoupling | yes | What is SQS? (F); Standard vs FIFO? (F) | — | Producer puts messages on a queue; consumers pull and delete; Standard vs FIFO ordering shown [M] |
| aws.sqs-visibility-timeout | Visibility timeout and long polling | I | aws.sqs | yes | What is visibility timeout? (F); Short vs long polling? (M) | — | A message goes invisible while processed; crash makes it reappear; long polling vs short polling calls [M] |
| aws.sqs-dlq | Dead-letter queues | I | aws.sqs | yes | What is a DLQ and why use one? (F) | — | A message fails N receives and is moved to a dead-letter queue for inspection [S] |
| aws.lambda-error-handling | Lambda retries, DLQs and idempotency | I | aws.lambda-triggers, aws.sqs-dlq | yes | What happens when an async Lambda fails? (F); Why make handlers idempotent? (M) | — | Async invocation fails, retries twice, then lands in a DLQ; idempotent handler survives duplicate [M] |
| aws.sns | SNS topics and fan-out | B | aws.decoupling | yes | What is SNS? (F); SQS vs SNS? (F) | — | One published message pushed to email, SMS, and queue subscribers at once [S] |
| aws.sns-sqs-fanout | SNS + SQS fan-out pattern | I | aws.sns, aws.sqs | yes | How do you send one event to many consumers reliably? (F) | — | SNS topic fans out to three queues, each consumer works independently and retries on its own [M] |
| aws.eventbridge | EventBridge event bus and rules | I | aws.sns | yes | EventBridge vs SNS? (F); How do you run a job on a schedule? (F) | — | Events matched by rules are routed to targets; a schedule rule fires a job [M] |
| aws.kinesis-streams | Kinesis Data Streams | I | aws.sqs, de.batch-vs-streaming | yes | Kinesis vs SQS? (F); What is a shard? (M) | — | Records hash to shards in an ordered stream; multiple consumers replay at their own position [M] |
| aws.queue-vs-stream-vs-topic | Choosing SQS, SNS, Kinesis or EventBridge | I | aws.sqs, aws.sns, aws.eventbridge, aws.kinesis-streams | yes | When do you pick SQS, SNS, Kinesis or EventBridge? (F) | — | Decision tree: one consumer? many? replay? routing rules? lands on the right service [S] |
| aws.messaging-delivery-semantics | Delivery semantics: at-least-once, ordering, idempotent consumers | A | aws.sqs-visibility-timeout, aws.kinesis-streams, aws.lambda-error-handling | yes | Why can SQS standard deliver a message twice? (M); How do you get ordering with FIFO or shards? (S) | — | Timeline: standard queue delivers a message twice; consumer dedups by id; FIFO vs standard compared [M] |
| aws.msk-and-mq | MSK and Amazon MQ | A | aws.kinesis-streams, de.kafka-fundamentals | yes | Kinesis vs managed Kafka (MSK)? (M) | — | Same producers feeding Kinesis shards vs Kafka partitions side by side [S] |
| aws.event-driven-architecture | Event-driven design with SQS, SNS, EventBridge and Lambda | A | aws.sns-sqs-fanout, aws.eventbridge, aws.serverless-pattern | yes | When do you choose SQS vs SNS vs Kinesis vs EventBridge? (M); Design an order-processing flow. (S) | — | Order placed event fans through SNS, SQS, EventBridge and Lambda to billing, stock, email [L] |

### M9 Edge & DNS
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.route53 | Route 53 hosted zones and records | B | cs.dns-basics, cs.dns-resolution | yes | What is Route 53? (F); A vs CNAME vs Alias? (F) | — | Browser asks Route 53 for a name and gets back A, CNAME or alias record [M] |
| aws.route53-routing | Routing policies (simple, weighted, latency, failover, geo) | I | aws.route53 | yes | Latency vs geolocation routing? (F); How do you do failover with Route 53? (M) | — | Same query from three users gets different answers under weighted, latency and failover policies [M] |
| aws.cloudfront | CloudFront CDN | B | aws.availability-zone, aws.s3-overview | yes | What is CloudFront and why use a CDN? (F); What is an edge location used for? (F) | — | User far from origin gets content from nearby edge cache; first request misses, next hits [M] |
| aws.cloudfront-caching | TTL, invalidation and cache keys | I | aws.cloudfront, cs.http-semantics-caching | yes | How do you update a cached file? (F) | — | File cached with a TTL; updating the origin still serves stale until invalidation or versioned filename [S] |
| aws.cloudfront-oac | Securing S3 behind CloudFront (OAC), HTTPS, WAF | I | aws.cloudfront, aws.s3-access-control | yes | How do you keep a bucket private but serve it via CDN? (F); WAF vs Shield? (M) | — | Bucket locked private; only CloudFront with OAC can read; WAF filters bad requests at the edge [M] |
| aws.global-accelerator | Global Accelerator vs CloudFront | A | aws.cloudfront | yes | Global Accelerator vs CloudFront? (M) | — | CloudFront caches content at edge; Accelerator routes TCP/UDP over AWS backbone to nearest healthy endpoint [S] |
| aws.waf-shield | WAF and Shield | I | aws.cloudfront | yes | WAF vs Shield? (F) | — | Malicious request blocked by WAF rule; flood absorbed by Shield [S] |

### M10 Scaling & load balancing
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.elb-overview | Elastic Load Balancing (and vertical vs horizontal scaling) | B | aws.ec2-overview, aws.subnet | yes | What does a load balancer do? (F); Scale up vs scale out? (F) | — | Requests spread across servers; scale-up vs scale-out compared as the load grows [M] |
| aws.alb-vs-nlb | ALB vs NLB vs GLB | B | aws.elb-overview | yes | ALB vs NLB? (F); Layer 7 vs layer 4? (M) | — | Request path inspected by ALB (URL routing) vs raw TCP forwarded by NLB [S] |
| aws.target-groups-health | Target groups and health checks | I | aws.elb-overview | yes | What happens when a target fails its health check? (F) | — | Health check fails on one target; the load balancer stops sending traffic to it then resumes [S] |
| aws.sticky-sessions | Sticky sessions | I | aws.target-groups-health | yes | What are sticky sessions and why avoid them? (F) | — | Cookie pins a user to one server; when it dies the session is lost [S] |
| aws.asg | Auto Scaling groups | B | aws.elb-overview, aws.ami | yes | What is an Auto Scaling group? (F); What is a launch template? (M) | — | Traffic spike adds instances from a launch template; quiet period removes them [M] |
| aws.asg-scaling-policies | Target tracking, step and scheduled scaling | I | aws.asg | yes | Dynamic vs scheduled scaling? (F) | — | CPU line chases a target value (target tracking) vs step vs scheduled scaling on the same chart [M] |
| aws.high-availability | High availability across AZs | B | aws.availability-zone, aws.asg, aws.rds-multi-az | yes | How do you make an app survive an AZ failure? (F) | — | Two AZs run the full stack; one AZ fails and users see no outage [M] |

### M11 Monitoring, security & governance
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.cloudwatch-metrics-alarms | CloudWatch metrics, dashboards and alarms | B | aws.ec2-overview | yes | What is CloudWatch? (F); How do you alert on high CPU? (F); Why is memory not a default metric? (M) | — | Metric line crosses a threshold, alarm flips to ALARM and triggers a notification [M] |
| aws.cloudwatch-metrics | CloudWatch metrics | B | aws.ec2-overview | yes | Why is memory not a default metric? (M); What is CloudWatch? (F) | — | Metric points arrive every minute into a graph; custom metric added [S] |
| aws.cloudwatch-logs | CloudWatch Logs | B | aws.cloudwatch-metrics-alarms | yes | Where do Lambda logs go? (F) | — | Lambda and EC2 log lines stream into a log group and a filter finds an error [S] |
| aws.x-ray-tracing | X-Ray and distributed tracing | A | aws.cloudwatch-metrics-alarms, aws.api-gateway | yes | How do you find which service in a chain is slow? (M) | — | A request across gateway, Lambda and DB drawn as a waterfall of timed spans [M] |
| aws.cloudtrail | CloudTrail audit logs | B | aws.iam-overview | yes | CloudWatch vs CloudTrail? (F); Who deleted this resource? (F) | — | An API call (delete bucket) recorded as who, what, when in an audit trail [S] |
| aws.kms | KMS keys and encrypting at rest | I | aws.iam-policy | yes | What is KMS? (F); How do you encrypt an S3 bucket or EBS volume? (F) | — | A key encrypts and decrypts data; access through key policy; key material never leaves [M] |
| aws.s3-encryption | S3 encryption: SSE-S3, SSE-KMS, SSE-C | I | aws.s3-overview, aws.kms | yes | SSE-S3 vs SSE-KMS vs SSE-C? (F) | — | Upload encrypted three ways with who holds the key highlighted [S] |
| aws.secrets-parameter-store | Secrets Manager vs Parameter Store | I | aws.kms | yes | Where do you store DB passwords? (F); Secrets Manager vs SSM Parameter Store? (M) | — | App fetches the DB password at runtime from a secret store, with rotation shown [S] |
| aws.kms-envelope-encryption | Envelope encryption and key policies | A | aws.kms, aws.identity-vs-resource-policy | yes | What is envelope encryption and why use it? (S); Who can use a KMS key? (M) | — | A data key encrypts the file; the master key encrypts the data key; both stored together [M] |
| aws.permission-boundaries-scps | Permission boundaries and service control policies | A | aws.iam-policy-evaluation, aws.organizations-accounts | yes | SCP vs IAM policy? (M); What is a permission boundary? (S) | — | Nested rings: SCP outer limit, boundary, identity policy; effective permission is the overlap [M] |
| aws.security-services | GuardDuty, Inspector, Config and Security Hub | I | aws.cloudtrail | yes | Which service detects threats and which checks compliance? (F) | — | Four lenses over an account: threat detection, vulnerability scan, config drift, central findings [M] |

### M12 Containers & delivery
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.containers-vs-vms | Containers vs VMs | B | aws.ec2-overview | yes | What is a container and how does it differ from a VM? (F) | — | Stack diagram: VMs each carry a guest OS, containers share one kernel; start-up time race [M] |
| aws.ecs-overview | ECS clusters, task definitions, services, and ECR | I | aws.containers-vs-vms, aws.iam-role | yes | What is ECS? (F); Where do you store Docker images on AWS? (F); Task vs service? (M) | — | Image in ECR becomes a task definition run as tasks by a service that keeps N alive [M] |
| aws.ecr | ECR container registry | B | aws.containers-vs-vms | yes | Where do you store Docker images on AWS? (F) | — | Image built, pushed to ECR, pulled by ECS tasks [S] |
| aws.fargate-and-eks | Fargate vs EC2 launch type, ECS vs EKS | I | aws.ecs-overview | yes | ECS vs EKS? (F); What is Fargate? (F) | — | Same app on EC2-backed ECS (you manage nodes), Fargate (no nodes), EKS (Kubernetes) [M] |
| aws.fargate | Fargate (serverless containers) | I | aws.ecs-overview | yes | What is Fargate? (F) | — | Task launches with no instance to manage; billing by task size [S] |
| aws.eks-vs-ecs | EKS vs ECS | I | aws.ecs-overview | yes | ECS vs EKS? (F) | — | Same app described as an ECS task definition vs a Kubernetes pod and deployment [S] |
| aws.cloudformation | Infrastructure as Code with CloudFormation | I | aws.ec2-overview | yes | What is IaC and why use it? (F); CloudFormation vs Terraform? (M) | — | Template declares resources; stack creates them in order; editing template shows a change set [M] |
| aws.ci-cd-services | CodeBuild / CodePipeline / CodeDeploy flow | I | aws.ec2-overview | yes | What is CI/CD? (F); How do you build a CI/CD pipeline on AWS? (M) | — | Commit flows through build, test, deploy stages in a pipeline with a gate [S] |
| aws.deployment-strategies | Rolling, blue/green and canary deploys | I | aws.asg, aws.ci-cd-services | yes | Blue/green vs rolling? (F) | — | Fleet updated rolling vs blue/green traffic switch vs canary 5% first [M] |
| aws.cdk-and-terraform | CDK, Terraform and drift | A | aws.cloudformation | yes | CloudFormation vs Terraform? (M) | — | Code compiles into a template; manual console change causes drift detected against the template [M] |

### M13 Data & analytics services
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.s3-data-lake | Data lake on S3 (and OLTP vs OLAP services) | I | aws.s3-overview, de.data-lake, sql.oltp-vs-olap | yes | What is a data lake and how do you build one on AWS? (F); Which service for OLTP and which for OLAP? (F) | — | Raw files land in S3 zones, catalogued and queried by many engines [M] |
| aws.glue-catalog | Glue Data Catalog and crawlers | I | aws.s3-data-lake | yes | What does a Glue crawler do? (F) | — | Crawler scans S3 files and writes a table schema into the catalog [S] |
| aws.glue-etl | Glue ETL jobs | I | aws.glue-catalog, de.etl | yes | ETL vs ELT? (F); Glue vs EMR? (M) | — | A serverless Spark job reads a catalog table, transforms and writes Parquet [S] |
| aws.athena | Athena: SQL on S3 (with Parquet and partitions) | I | aws.glue-etl, de.parquet | yes | What is Athena and how is it billed? (F); Why Parquet over CSV for Athena? (M) | — | SQL query over partitioned Parquet in S3 scans only needed files; CSV scan compared [M] |
| aws.redshift | Redshift data warehouse | I | sql.oltp-vs-olap | yes | Redshift vs RDS? (F); Redshift vs Athena? (M) | — | Leader node splits a query across compute nodes holding columnar slices [M] |
| aws.emr | EMR and big-data clusters | I | aws.s3-data-lake, de.spark-what-and-why | yes | Glue vs EMR? (F) | — | Cluster spun up to run a Spark job on S3 data and shut down [S] |
| aws.opensearch | OpenSearch Service | I | aws.rds | yes | When would you use OpenSearch? (F) | — | Logs indexed into inverted index; a keyword search returns hits fast [S] |
| aws.lake-formation | Lake Formation and data governance on AWS | A | aws.s3-data-lake, aws.glue-catalog | yes | How do you control column-level access in a lake? (S) | — | Different users query one table and see different columns and rows [M] |
| aws.kinesis-firehose | Kinesis Data Firehose and Data Analytics | I | aws.kinesis-streams, aws.s3-data-lake | yes | Streams vs Firehose? (F) | — | Stream records buffered and delivered in batches to S3 without writing consumer code [S] |
| aws.streaming-pipeline | Reference design: real-time analytics pipeline | I | aws.kinesis-firehose, aws.athena | yes | Design clickstream analytics. (M); How do you get logs into S3 near real time? (F) | — | Clicks flow Kinesis, Firehose, S3, Athena dashboard in near real time [M] |

### M14 ML services
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.ai-managed-services | Managed AI APIs (Rekognition, Comprehend, Textract, Polly...) | B | aws.what-is-cloud | yes | When do you use Rekognition instead of training your own model? (F) | — | Image in, labels out: pre-built API call returns results with no training [S] |
| aws.sagemaker-overview | SageMaker overview and the ML lifecycle on AWS | B | aws.s3-overview | yes | What is SageMaker? (F); Steps to take a model from data to production? (F) | — | Notebook, training, registry, endpoint conveyor for the ML lifecycle [M] |
| aws.sagemaker-training | SageMaker training jobs | I | aws.sagemaker-overview | yes | How does a training job run? (F) | — | Data from S3 and a container spin up a training instance that saves the model back to S3 [M] |
| aws.sagemaker-endpoints | Real-time, batch and async inference | I | aws.sagemaker-training, ml.model-serving-basics | yes | Real-time endpoint vs batch transform? (F) | — | Same model served: live request-response endpoint vs scheduled batch over a file [M] |
| aws.ml-lifecycle-aws | The ML lifecycle on AWS | B | aws.sagemaker-overview | yes | Steps to take a model from data to production? (F) | — | Conveyor: data prep, train, evaluate, deploy, monitor, loop back [M] |
| aws.bedrock | Bedrock and foundation models (overview) | I | aws.ai-managed-services | yes | What is Bedrock and how does it differ from SageMaker? (F) | — | Prompt sent through one API to a choice of foundation models, no GPU management [S] |

### M15 Architecture & cost
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| aws.well-architected | Well-Architected pillars and design for failure | B | aws.high-availability | yes | Name the Well-Architected pillars. (F); What does "everything fails" mean in AWS design? (M) | — | Six pillars as columns; a sample architecture scored and a single point of failure removed [M] |
| aws.design-for-failure | Design for failure | B | aws.high-availability | yes | What does everything fails mean in AWS design? (F) | — | Random chaos kills components one by one while the redundant design stays up [M] |
| aws.rto-rpo | RTO and RPO | B | aws.availability-zone | yes | RTO vs RPO? (F) | — | Timeline with a disaster marker: RPO is how far back data is lost, RTO is how long until back up [S] |
| aws.dr-strategies | Backup-restore, pilot light, warm standby, multi-site | I | aws.rto-rpo | yes | What is a disaster recovery strategy? (F); Pilot light vs warm standby? (M) | — | Four rungs from backup-restore to multi-site with cost vs recovery time sliding [M] |
| aws.backup-and-recovery-service | AWS Backup and centralised backups | I | aws.rto-rpo | yes | How do you back up many services consistently? (F) | — | Backup plan schedules snapshots across EBS, RDS and S3 into a vault [S] |
| aws.cost-optimization | Cost optimisation levers, Cost Explorer, Budgets and tagging | B | aws.ec2-pricing | yes | How do you reduce an AWS bill? (F); How do you track spend per team? (M) | — | A bill breakdown shrinks as rightsizing, pricing models and tagging each take a cut [M] |
| aws.cost-levers | Cost levers: rightsizing, pricing models, storage tiers | B | aws.ec2-pricing | yes | How do you reduce an AWS bill? (F) | — | Underused instance shrinks, steady load moved to Savings Plan, cold data to archive [M] |
| aws.cost-tools | Cost Explorer, Budgets and tagging | B | aws.cost-levers | yes | How do you track spend per team? (F) | — | Tags colour the bill by team in Cost Explorer; Budget alarm fires [S] |
| aws.static-site-design | Reference design: global static site on S3 + CloudFront + Route 53 | B | aws.s3-access-control, aws.cloudfront, aws.route53 | yes | How do you host a static website globally on AWS? (F) | — | Browser to Route 53 to CloudFront to private S3 bucket step by step [M] |
| aws.three-tier-web-app | Reference design: scalable three-tier web app | I | aws.vpc-design, aws.asg, aws.rds-multi-az, aws.cloudfront | yes | Design a highly available web app. (F); Where do the web, app and DB tiers live? (F) | — | Users, load balancer, web ASG, app ASG, multi-AZ database drawn tier by tier [L] |
| aws.multi-region-architecture | Multi-region active-active and active-passive designs | A | aws.dr-strategies, aws.route53-routing, aws.aurora, aws.dynamodb-overview | yes | When do you need multi-region? (M); How do you replicate data across regions? (S) | — | Two regions with replicated data; Route 53 fails over when one region dies [L] |
| aws.data-transfer-costs | Data transfer costs (cross-AZ, internet egress, NAT) | A | aws.cost-optimization, aws.nat-gateway, aws.vpc-endpoints | yes | Why is my NAT gateway bill high? (M); What does cross-AZ traffic cost? (S) | — | Traffic lines coloured by price: same-AZ free, cross-AZ, NAT, internet egress; routing change cuts cost [M] |

## Cut list (after override)
- Still excluded as owned elsewhere: CIDR maths and DNS theory (`cs.*`), SQL vs NoSQL and OLTP vs OLAP (`sql.*`), data lake/columnar concepts (`de.*`), scaling theory (`sd.vertical-vs-horizontal-scaling`).
- Still excluded: certification trivia, exact limits and prices, console click-paths, Lightsail/Outposts/Wavelength/Snowball, AppSync/Amplify/SES, deep Kubernetes, Redshift/EMR/Glue tuning, SageMaker algorithm catalogue.

## Counts
- Total concepts: **168** (M1 10, M2 11, M3 11, M4 17, M5 14, M6 15, M7 14, M8 13, M9 7, M10 7, M11 11, M12 10, M13 10, M14 6, M15 12).
- By level: B 81, I 65, A 22.
- Anim yes: 168 (100%).

## Questions-only items
| slug | question |
|---|---|
| aws.q.s3-vs-ebs-vs-efs | Compare S3, EBS and EFS: access method, scope (AZ vs region), sharing, typical use. |
| aws.q.sg-vs-nacl | Security group vs NACL: level, stateful vs stateless, allow-only vs allow+deny. |
| aws.q.sqs-vs-sns | SQS vs SNS: pull vs push, one consumer vs fan-out, retention. |
| aws.q.iam-user-vs-role | IAM user vs role: long-term vs temporary credentials, who assumes them. |
| aws.q.multi-az-vs-read-replica | RDS Multi-AZ vs read replica: availability vs read scaling, sync vs async. |
| aws.q.alb-vs-nlb | ALB vs NLB: layer 7 vs layer 4, use cases. |
| aws.q.igw-vs-nat | Internet gateway vs NAT gateway. |
| aws.q.stop-vs-terminate | EC2 stop vs terminate vs hibernate. |
| aws.q.ebs-vs-instance-store | EBS vs instance store durability. |
| aws.q.rds-vs-dynamodb | RDS vs DynamoDB: schema, scaling, query flexibility. |
| aws.q.cloudwatch-vs-cloudtrail | CloudWatch (metrics/logs) vs CloudTrail (API audit). |
| aws.q.ecs-vs-eks | ECS vs EKS vs Fargate. |
| aws.q.kinesis-vs-sqs | Kinesis Data Streams vs SQS. |
| aws.q.secrets-vs-parameter-store | Secrets Manager vs SSM Parameter Store. |
| aws.q.ebs-snapshot-vs-ami | EBS snapshot vs AMI. |
| aws.q.redshift-vs-athena | Redshift vs Athena. |
| aws.q.eventbridge-vs-sns | EventBridge vs SNS. |
| aws.q.alias-vs-cname | Route 53 Alias vs CNAME record. |
| aws.q.public-vs-private-subnet | What makes a subnet public? |
| aws.q.lambda-timeout-limit | Maximum Lambda runtime and what to do for longer jobs. |
| aws.q.vpc-peering-transitive | Is VPC peering transitive? What to use instead? |
| aws.q.s3-durability-nines | What does "11 nines of durability" mean vs availability? |
| aws.q.ri-vs-savings-plan | Reserved Instances vs Savings Plans. |


## Cross-domain id requests
- Uses `cs.subnets-and-cidr`, `cs.nat`, `cs.dns-basics`, `cs.dns-resolution`, `cs.http-semantics-caching` (all present in core-cs.draft.md; if core-cs renames them, AWS prerequisites must follow).
- Uses `sql.oltp-vs-olap`, `sql.sql-vs-nosql` (present in sql.draft.md), `de.data-lake`, `de.parquet`, `de.etl`, `de.batch-vs-streaming` (present in data-engineering.final.md), `ml.model-serving-basics` (present in ml.draft.md; confirm after ML review).
- core-cs draft notes it may later add `cs.containers-vs-vms`; if so, `aws.containers-vs-vms` should become an AWS-framed concept with that as prerequisite (no change needed now).


## Review notes
- Cap: draft had 140 concepts (B 79, I 61, A 0, anim 60%); final 117 (B 61, I 46, A 10), anim yes 61 (52%). ~35 cuts/merges (see Cut list) offset by 10 new/promoted A concepts.
- A tier (10), chosen as the most interview-valuable senior topics: iam-policy-evaluation (promoted from I), vpc-design (promoted from three-tier-vpc and generalised to multi-AZ tiers + CIDR planning), dynamodb-partitions (new: hot keys, key design), transit-gateway (new), messaging-delivery-semantics (new), event-driven-architecture (new, absorbs the draft queue-vs-stream-vs-topic chooser), kms-envelope-encryption (split from kms), permission-boundaries-scps (new), multi-region-architecture (new), data-transfer-costs (new). Every A concept has senior-flavoured seeds; B/I concepts stay fresher-led.
- Fresher fit: every B and I concept has at least one F-tagged seed (scripted check). Seeds that were M-only in the draft (s3-lifecycle seeds fine; lambda-cold-start, ECS, Step Functions, eventbridge, SQS visibility, CloudFront caching, IAM trust policy, identity-vs-resource, Glue/Athena, route53-routing, dynamodb-capacity/indexes, lambda-in-vpc, vpc-endpoints) were rewritten to start with an F-level question.
- Level changes: rto-rpo B (it is a stock fresher question); athena B -> I; kms/secrets stay I; sagemaker-overview B but anchored to s3-overview (not the ML lifecycle).
- Top ~30 fresher AWS questions coverage check: cloud/IaaS-PaaS-SaaS; Region vs AZ vs edge; shared responsibility; IAM user/group/role/policy; root account/MFA/least privilege; EC2 types/pricing (On-Demand vs Reserved vs Spot); stop vs terminate; AMI; EBS vs instance store vs EFS vs S3; S3 classes/versioning/lifecycle/presigned URL/private bucket; VPC/subnets/public vs private; IGW vs NAT; SG vs NACL; peering; VPN vs Direct Connect; RDS Multi-AZ vs read replica; RDS vs DynamoDB; DynamoDB keys/Query vs Scan/GSI; ElastiCache Redis vs Memcached; Lambda/cold start/triggers; API Gateway; SQS vs SNS; Standard vs FIFO; DLQ; Kinesis vs SQS; Route 53 policies/Alias vs CNAME; CloudFront; ALB vs NLB; ASG; HA across AZs; CloudWatch vs CloudTrail; KMS/Secrets Manager; ECS vs EKS/Fargate; CloudFormation; Well-Architected; RTO/RPO/DR; cost reduction. All covered.
- DAG check: scripted; every AWS prerequisite is an earlier AWS row or an exact id present in core-cs/sql/ml drafts or data-engineering.final.md. Fixed: `aws.asg-scaling-policies` no longer depends on the later CloudWatch concept (it appears in M11 after M10).
- Note on `aws.lambda-error-handling`: moved to M8 (after DLQ concept) so its prerequisites precede it.


## Override revision
Owner overrides (no cap, 100% animated, size tags) applied.
- Split back out (merged only for the cap): iam-best-practices into `aws.root-user`, `aws.mfa`, `aws.least-privilege`; `aws.route-table-and-igw` into `aws.route-table` and `aws.internet-gateway`; `aws.glue` into `aws.glue-catalog` and `aws.glue-etl`; `aws.sagemaker-train-deploy` into `aws.sagemaker-training` and `aws.sagemaker-endpoints`.
- Restored from the draft: edge-location, global-vs-regional, free-tier-and-accounts, instance-profile, sso-federation, key-pairs-ssh, ebs-volume-types, instance-store, s3-keys-prefixes, s3-static-website, s3-event-notifications, cloudwatch-metrics, ecr, fargate, eks-vs-ecs, ml-lifecycle-aws, queue-vs-stream-vs-topic, serverless-meaning, design-for-failure, cost-levers, cost-tools.
- Newly added (senior-valued, more A tier): imds, placement-groups, s3-performance, privatelink, rds-proxy, aurora-serverless-global, dynamodb-dax, msk-and-mq, global-accelerator, x-ray-tracing, cdk-and-terraform, lake-formation, plus I-level s3-encryption, s3-replication, cidr-in-vpc, rds-backups, dynamodb-streams, lambda-layers-versions, api-gateway-auth-throttling, sticky-sessions, waf-shield, security-services, emr, opensearch, backup-and-recovery-service.
- Question items that are now concepts were removed from Questions-only; genuine X-vs-Y Q&A remain.
- Final counts: total 168, B 81, I 65, A 22; anim yes = 168.
