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
Columns: id | title | lvl | prereqs | anim | question seeds | maps to existing (all —).

### M1 Cloud & global infrastructure
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.what-is-cloud | What cloud computing is (IaaS/PaaS/SaaS) | B | — | no | What is cloud computing? (F); IaaS vs PaaS vs SaaS with AWS examples? (F) | — |
| aws.pay-as-you-go | Pay-as-you-go and elasticity | B | aws.what-is-cloud | yes | Why is cloud cheaper for spiky workloads? (F); Scalability vs elasticity? (F) | — |
| aws.region | Regions | B | aws.what-is-cloud | yes | What is an AWS Region and how do you pick one? (F) | — |
| aws.availability-zone | Availability Zones (and edge locations) | B | aws.region | yes | What is an AZ and why deploy across several? (F); Region vs AZ vs edge location? (F) | — |
| aws.shared-responsibility | Shared responsibility model | B | aws.what-is-cloud | no | Who secures what in AWS? (F); Is patching RDS your job? (M) | — |
| aws.api-access-and-arn | Console, CLI, SDK, and ARNs | B | aws.what-is-cloud | no | What ways are there to interact with AWS? (F); What is an ARN? (F) | — |
| aws.organizations-accounts | Multiple accounts and AWS Organizations | I | aws.shared-responsibility | no | Why use multiple AWS accounts? (F); What is AWS Organizations? (M) | — |

### M2 IAM
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.iam-overview | IAM: identity and access management | B | aws.shared-responsibility | no | What is IAM? (F); Is IAM global or regional? (F) | — |
| aws.iam-user-group | IAM users, groups and credentials | B | aws.iam-overview | no | IAM user vs group? (F); Access keys vs password? (F) | — |
| aws.iam-policy | IAM policies (JSON allow/deny) | B | aws.iam-user-group | yes | What does an IAM policy contain? (F); Explicit deny vs implicit deny? (M) | — |
| aws.iam-role | IAM roles and temporary credentials (incl. roles for EC2) | B | aws.iam-policy | yes | IAM role vs user? (F); Why give an EC2 instance a role instead of access keys? (F) | — |
| aws.iam-best-practices | Root user, MFA and least privilege | B | aws.iam-user-group, aws.iam-policy | no | Why not use the root account day to day? (F); What is least privilege? (F); How do you secure the root account? (F) | — |
| aws.identity-vs-resource-policy | Identity-based vs resource-based policies | I | aws.iam-policy | no | What is a bucket policy and how does it differ from an IAM policy? (F); Identity vs resource policy? (M) | — |
| aws.trust-policy-assume-role | Trust policies and assuming a role (STS) | I | aws.iam-role | yes | What is a trust policy? (F); How does cross-account access work? (M) | — |
| aws.iam-policy-evaluation | How a request is evaluated (explicit deny, allow, boundaries) | A | aws.identity-vs-resource-policy, aws.trust-policy-assume-role | yes | What wins: allow or deny? (M); How do identity, resource and boundary policies combine? (S) | — |

### M3 Compute with EC2
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.ec2-overview | EC2: virtual servers in the cloud | B | aws.availability-zone | yes | What is EC2? (F); Is EC2 IaaS or PaaS? (F) | — |
| aws.ami | AMIs (machine images) | B | aws.ec2-overview | yes | What is an AMI? (F); How do you replicate a configured server? (F) | — |
| aws.instance-types | Instance families and sizing | B | aws.ec2-overview | no | What do t3 / c5 / r5 / m5 families mean? (F); How do you pick an instance type? (M) | — |
| aws.ec2-lifecycle | Instance states: stop, terminate, hibernate | B | aws.ec2-overview | no | Stop vs terminate? (F); What happens to data on stop? (F) | — |
| aws.ec2-pricing | On-Demand, Reserved, Spot, Savings Plans | B | aws.ec2-overview | no | On-Demand vs Reserved vs Spot? (F); When is Spot a bad idea? (M) | — |
| aws.user-data | User data and bootstrapping | B | aws.ec2-overview | no | What is user data? (F) | — |
| aws.ec2-access-and-ips | Key pairs, SSH, public IP vs Elastic IP | B | aws.ec2-overview | no | How do you SSH into an instance? (F); Public IP vs Elastic IP? (F) | — |

### M4 Storage
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.block-file-object | Block vs file vs object storage | B | aws.what-is-cloud | yes | S3 vs EBS vs EFS? (F); Block vs object storage? (F) | — |
| aws.ebs | EBS volumes, volume types and instance store | B | aws.block-file-object, aws.ec2-overview | yes | What is EBS? (F); EBS vs instance store? (F); gp3 vs io2? (M) | — |
| aws.ebs-snapshot | EBS snapshots and backups | B | aws.ebs | no | How do you back up an EBS volume? (F); Are snapshots incremental? (M) | — |
| aws.efs | EFS shared file system | B | aws.block-file-object | no | What is EFS and when do you use it over EBS? (F) | — |
| aws.s3-overview | S3 buckets, objects, keys and prefixes | B | aws.block-file-object | yes | What is S3? (F); Does S3 have folders? (F) | — |
| aws.s3-storage-classes | S3 storage classes | B | aws.s3-overview | no | Standard vs IA vs Glacier? (F); Intelligent-Tiering use? (M) | — |
| aws.s3-lifecycle | S3 lifecycle rules | I | aws.s3-storage-classes | no | How do you auto-archive old logs? (F) | — |
| aws.s3-versioning | S3 versioning and delete markers | B | aws.s3-overview | no | What does versioning protect against? (F); What is MFA delete? (M) | — |
| aws.s3-durability | S3 durability vs availability and consistency | I | aws.s3-overview, aws.availability-zone | no | What does "11 nines" mean? (F); Durability vs availability? (M) | — |
| aws.s3-access-control | Bucket policies, ACLs, Block Public Access | B | aws.s3-overview, aws.identity-vs-resource-policy | no | How do you make a bucket private? (F); Bucket policy vs ACL? (M) | — |
| aws.s3-presigned-url | Presigned URLs | I | aws.s3-access-control | no | How do you share a private object temporarily? (F) | — |

### M5 Networking with VPC
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.vpc | VPC: your private network | B | aws.region, cs.subnets-and-cidr | yes | What is a VPC? (F); What does 10.0.0.0/16 mean? (F) | — |
| aws.subnet | Subnets (public vs private) | B | aws.vpc, aws.availability-zone | yes | Public vs private subnet? (F); Can a subnet span AZs? (F) | — |
| aws.route-table-and-igw | Route tables and the internet gateway | B | aws.subnet | yes | What makes a subnet public? (F); What does an internet gateway do? (F) | — |
| aws.nat-gateway | NAT gateway | B | aws.route-table-and-igw, cs.nat | yes | NAT gateway vs internet gateway? (F); Why must it sit in a public subnet? (M) | — |
| aws.security-group | Security groups | B | aws.subnet | yes | What is a security group? (F); Are SGs stateful? (F) | — |
| aws.nacl | Network ACLs | B | aws.security-group | yes | Security group vs NACL? (F); Stateful vs stateless? (F) | — |
| aws.vpc-peering | VPC peering | I | aws.vpc | no | How do you connect two VPCs? (F); Is peering transitive? (M) | — |
| aws.vpc-endpoints | VPC endpoints (gateway and interface) | I | aws.route-table-and-igw, aws.s3-overview | yes | How can an instance reach S3 without the internet? (F); Gateway vs interface endpoint? (M) | — |
| aws.vpn-direct-connect | Site-to-site VPN and Direct Connect | I | aws.vpc | no | VPN vs Direct Connect? (F) | — |
| aws.vpc-design | Multi-AZ VPC design: public, private and database tiers | A | aws.nat-gateway, aws.nacl, aws.vpc-endpoints | yes | Design a VPC for a web app plus database. (M); How do you plan CIDR for growth and peering? (S) | — |
| aws.transit-gateway | Transit Gateway: hub-and-spoke connectivity | A | aws.vpc-peering, aws.vpn-direct-connect | no | Peering vs Transit Gateway at 20 VPCs? (S) | — |

### M6 Databases
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.rds | RDS: managed relational databases (vs DB on EC2) | B | aws.ec2-overview, aws.subnet | yes | What is RDS and which engines does it support? (F); Why RDS instead of MySQL on EC2? (F) | — |
| aws.rds-multi-az | RDS Multi-AZ | B | aws.rds | yes | What is Multi-AZ? (F); Multi-AZ vs read replica? (F) | — |
| aws.rds-read-replica | RDS read replicas | B | aws.rds | no | When do you use read replicas? (F); Is replication sync or async? (M) | — |
| aws.aurora | Aurora architecture | I | aws.rds-multi-az, aws.rds-read-replica | yes | Aurora vs RDS? (F); Why is Aurora failover fast? (M) | — |
| aws.dynamodb-overview | DynamoDB tables, items, attributes (vs RDS) | B | aws.rds, sql.sql-vs-nosql | yes | What is DynamoDB? (F); RDS vs DynamoDB? (F) | — |
| aws.dynamodb-keys | Partition key and sort key | B | aws.dynamodb-overview | yes | Partition key vs sort key? (F); What is a hot partition? (M) | — |
| aws.dynamodb-query-scan | Query vs Scan | B | aws.dynamodb-keys | no | Query vs Scan? (F) | — |
| aws.dynamodb-capacity | On-demand vs provisioned capacity (RCU/WCU) | I | aws.dynamodb-keys | no | On-demand vs provisioned capacity? (F) | — |
| aws.dynamodb-indexes | LSI and GSI | I | aws.dynamodb-query-scan | yes | GSI vs LSI? (F); When do you add a GSI? (M) | — |
| aws.dynamodb-partitions | How DynamoDB partitions data: hot keys and key design | A | aws.dynamodb-indexes, aws.dynamodb-capacity | yes | Why does a skewed partition key throttle you? (M); How do you design keys for an access pattern? (S) | — |
| aws.elasticache | ElastiCache (Redis, Memcached) | B | aws.rds | yes | Why add a cache? (F); Redis vs Memcached? (F) | — |
| aws.db-choice-map | Picking a database service | I | aws.aurora, aws.dynamodb-overview, aws.elasticache | no | Which AWS database suits graph, time-series or document data? (F); When would you choose DynamoDB over Aurora? (M) | — |

### M7 Serverless & Lambda
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.lambda-overview | Serverless and Lambda functions | B | aws.ec2-overview, aws.iam-role | yes | What is serverless? (F); What is Lambda and how is it billed? (F); EC2 vs Lambda? (F) | — |
| aws.lambda-triggers | Event sources and invocation types | B | aws.lambda-overview | yes | Which services can trigger Lambda? (F); Sync vs async invocation? (M) | — |
| aws.lambda-cold-start | Cold starts and execution environment reuse | I | aws.lambda-overview | yes | What is a cold start and how do you reduce it? (F) | — |
| aws.lambda-limits-concurrency | Timeout, memory and concurrency | I | aws.lambda-overview | no | What is the maximum Lambda duration? (F); Reserved vs provisioned concurrency? (M) | — |
| aws.lambda-in-vpc | Lambda in a VPC | I | aws.lambda-overview, aws.nat-gateway | no | Why can't my VPC Lambda reach the internet? (F) | — |
| aws.api-gateway | API Gateway | B | aws.lambda-overview | no | What does API Gateway do? (F); REST vs HTTP API? (M) | — |
| aws.step-functions | Step Functions | I | aws.lambda-triggers | no | When do you use Step Functions instead of chaining Lambdas? (F) | — |
| aws.serverless-pattern | Reference design: S3 -> Lambda -> DynamoDB | I | aws.lambda-triggers, aws.dynamodb-overview, aws.s3-overview | yes | Design an image-upload thumbnailer. (F); How do you trigger code on an S3 upload? (F) | — |

### M8 Messaging & integration
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.decoupling | Why decouple with messages | B | aws.what-is-cloud | yes | Tight vs loose coupling? (F) | — |
| aws.sqs | SQS queues | B | aws.decoupling | yes | What is SQS? (F); Standard vs FIFO? (F) | — |
| aws.sqs-visibility-timeout | Visibility timeout and long polling | I | aws.sqs | yes | What is visibility timeout? (F); Short vs long polling? (M) | — |
| aws.sqs-dlq | Dead-letter queues | I | aws.sqs | no | What is a DLQ and why use one? (F) | — |
| aws.lambda-error-handling | Lambda retries, DLQs and idempotency | I | aws.lambda-triggers, aws.sqs-dlq | no | What happens when an async Lambda fails? (F); Why make handlers idempotent? (M) | — |
| aws.sns | SNS topics and fan-out | B | aws.decoupling | yes | What is SNS? (F); SQS vs SNS? (F) | — |
| aws.sns-sqs-fanout | SNS + SQS fan-out pattern | I | aws.sns, aws.sqs | yes | How do you send one event to many consumers reliably? (F) | — |
| aws.eventbridge | EventBridge event bus and rules | I | aws.sns | no | EventBridge vs SNS? (F); How do you run a job on a schedule? (F) | — |
| aws.kinesis-streams | Kinesis Data Streams | I | aws.sqs, de.batch-vs-streaming | yes | Kinesis vs SQS? (F); What is a shard? (M) | — |
| aws.messaging-delivery-semantics | Delivery semantics: at-least-once, ordering, idempotent consumers | A | aws.sqs-visibility-timeout, aws.kinesis-streams, aws.lambda-error-handling | yes | Why can SQS standard deliver a message twice? (M); How do you get ordering with FIFO or shards? (S) | — |
| aws.event-driven-architecture | Event-driven design with SQS, SNS, EventBridge and Lambda | A | aws.sns-sqs-fanout, aws.eventbridge, aws.serverless-pattern | yes | When do you choose SQS vs SNS vs Kinesis vs EventBridge? (M); Design an order-processing flow. (S) | — |

### M9 Edge & DNS
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.route53 | Route 53 hosted zones and records | B | cs.dns-basics, cs.dns-records-and-caching | no | What is Route 53? (F); A vs CNAME vs Alias? (F) | — |
| aws.route53-routing | Routing policies (simple, weighted, latency, failover, geo) | I | aws.route53 | yes | Latency vs geolocation routing? (F); How do you do failover with Route 53? (M) | — |
| aws.cloudfront | CloudFront CDN | B | aws.availability-zone, aws.s3-overview | yes | What is CloudFront and why use a CDN? (F); What is an edge location used for? (F) | — |
| aws.cloudfront-caching | TTL, invalidation and cache keys | I | aws.cloudfront, cs.http-caching | no | How do you update a cached file? (F) | — |
| aws.cloudfront-oac | Securing S3 behind CloudFront (OAC), HTTPS, WAF | I | aws.cloudfront, aws.s3-access-control | no | How do you keep a bucket private but serve it via CDN? (F); WAF vs Shield? (M) | — |

### M10 Scaling & load balancing
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.elb-overview | Elastic Load Balancing (and vertical vs horizontal scaling) | B | aws.ec2-overview, aws.subnet | yes | What does a load balancer do? (F); Scale up vs scale out? (F) | — |
| aws.alb-vs-nlb | ALB vs NLB vs GLB | B | aws.elb-overview | no | ALB vs NLB? (F); Layer 7 vs layer 4? (M) | — |
| aws.target-groups-health | Target groups and health checks | I | aws.elb-overview | no | What happens when a target fails its health check? (F) | — |
| aws.asg | Auto Scaling groups | B | aws.elb-overview, aws.ami | yes | What is an Auto Scaling group? (F); What is a launch template? (M) | — |
| aws.asg-scaling-policies | Target tracking, step and scheduled scaling | I | aws.asg | no | Dynamic vs scheduled scaling? (F) | — |
| aws.high-availability | High availability across AZs | B | aws.availability-zone, aws.asg, aws.rds-multi-az | yes | How do you make an app survive an AZ failure? (F) | — |

### M11 Monitoring, security & governance
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.cloudwatch-metrics-alarms | CloudWatch metrics, dashboards and alarms | B | aws.ec2-overview | yes | What is CloudWatch? (F); How do you alert on high CPU? (F); Why is memory not a default metric? (M) | — |
| aws.cloudwatch-logs | CloudWatch Logs | B | aws.cloudwatch-metrics-alarms | no | Where do Lambda logs go? (F) | — |
| aws.cloudtrail | CloudTrail audit logs | B | aws.iam-overview | no | CloudWatch vs CloudTrail? (F); Who deleted this resource? (F) | — |
| aws.kms | KMS keys and encrypting at rest | I | aws.iam-policy | no | What is KMS? (F); How do you encrypt an S3 bucket or EBS volume? (F) | — |
| aws.secrets-parameter-store | Secrets Manager vs Parameter Store | I | aws.kms | no | Where do you store DB passwords? (F); Secrets Manager vs SSM Parameter Store? (M) | — |
| aws.kms-envelope-encryption | Envelope encryption and key policies | A | aws.kms, aws.identity-vs-resource-policy | yes | What is envelope encryption and why use it? (S); Who can use a KMS key? (M) | — |
| aws.permission-boundaries-scps | Permission boundaries and service control policies | A | aws.iam-policy-evaluation, aws.organizations-accounts | no | SCP vs IAM policy? (M); What is a permission boundary? (S) | — |

### M12 Containers & delivery
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.containers-vs-vms | Containers vs VMs | B | aws.ec2-overview | yes | What is a container and how does it differ from a VM? (F) | — |
| aws.ecs-overview | ECS clusters, task definitions, services, and ECR | I | aws.containers-vs-vms, aws.iam-role | yes | What is ECS? (F); Where do you store Docker images on AWS? (F); Task vs service? (M) | — |
| aws.fargate-and-eks | Fargate vs EC2 launch type, ECS vs EKS | I | aws.ecs-overview | no | ECS vs EKS? (F); What is Fargate? (F) | — |
| aws.cloudformation | Infrastructure as Code with CloudFormation | I | aws.ec2-overview | yes | What is IaC and why use it? (F); CloudFormation vs Terraform? (M) | — |
| aws.ci-cd-services | CodeBuild / CodePipeline / CodeDeploy flow | I | aws.ec2-overview | no | What is CI/CD? (F); How do you build a CI/CD pipeline on AWS? (M) | — |
| aws.deployment-strategies | Rolling, blue/green and canary deploys | I | aws.asg, aws.ci-cd-services | yes | Blue/green vs rolling? (F) | — |

### M13 Data & analytics services
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.s3-data-lake | Data lake on S3 (and OLTP vs OLAP services) | I | aws.s3-overview, de.data-lake, sql.oltp-vs-olap | yes | What is a data lake and how do you build one on AWS? (F); Which service for OLTP and which for OLAP? (F) | — |
| aws.glue | Glue: Data Catalog, crawlers and ETL jobs | I | aws.s3-data-lake, de.etl | no | What does Glue do? (F); ETL vs ELT? (F); Glue vs EMR? (M) | — |
| aws.athena | Athena: SQL on S3 (with Parquet and partitions) | I | aws.glue, de.parquet | yes | What is Athena and how is it billed? (F); Why Parquet over CSV for Athena? (M) | — |
| aws.redshift | Redshift data warehouse | I | sql.oltp-vs-olap | yes | Redshift vs RDS? (F); Redshift vs Athena? (M) | — |
| aws.kinesis-firehose | Kinesis Data Firehose and Data Analytics | I | aws.kinesis-streams, aws.s3-data-lake | yes | Streams vs Firehose? (F) | — |
| aws.streaming-pipeline | Reference design: real-time analytics pipeline | I | aws.kinesis-firehose, aws.athena | no | Design clickstream analytics. (M); How do you get logs into S3 near real time? (F) | — |

### M14 ML services
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.ai-managed-services | Managed AI APIs (Rekognition, Comprehend, Textract, Polly...) | B | aws.what-is-cloud | no | When do you use Rekognition instead of training your own model? (F) | — |
| aws.sagemaker-overview | SageMaker overview and the ML lifecycle on AWS | B | aws.s3-overview | yes | What is SageMaker? (F); Steps to take a model from data to production? (F) | — |
| aws.sagemaker-train-deploy | Training jobs and real-time, batch and async inference | I | aws.sagemaker-overview, ml.model-serving-basics | yes | How does a training job run? (F); Real-time endpoint vs batch transform? (M) | — |
| aws.bedrock | Bedrock and foundation models (overview) | I | aws.ai-managed-services | no | What is Bedrock and how does it differ from SageMaker? (F) | — |

### M15 Architecture & cost
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.well-architected | Well-Architected pillars and design for failure | B | aws.high-availability | no | Name the Well-Architected pillars. (F); What does "everything fails" mean in AWS design? (M) | — |
| aws.rto-rpo | RTO and RPO | B | aws.availability-zone | no | RTO vs RPO? (F) | — |
| aws.dr-strategies | Backup-restore, pilot light, warm standby, multi-site | I | aws.rto-rpo | yes | What is a disaster recovery strategy? (F); Pilot light vs warm standby? (M) | — |
| aws.cost-optimization | Cost optimisation levers, Cost Explorer, Budgets and tagging | B | aws.ec2-pricing | no | How do you reduce an AWS bill? (F); How do you track spend per team? (M) | — |
| aws.static-site-design | Reference design: global static site on S3 + CloudFront + Route 53 | B | aws.s3-access-control, aws.cloudfront, aws.route53 | yes | How do you host a static website globally on AWS? (F) | — |
| aws.three-tier-web-app | Reference design: scalable three-tier web app | I | aws.vpc-design, aws.asg, aws.rds-multi-az, aws.cloudfront | yes | Design a highly available web app. (F); Where do the web, app and DB tiers live? (F) | — |
| aws.multi-region-architecture | Multi-region active-active and active-passive designs | A | aws.dr-strategies, aws.route53-routing, aws.aurora, aws.dynamodb-overview | yes | When do you need multi-region? (M); How do you replicate data across regions? (S) | — |
| aws.data-transfer-costs | Data transfer costs (cross-AZ, internet egress, NAT) | A | aws.cost-optimization, aws.nat-gateway, aws.vpc-endpoints | no | Why is my NAT gateway bill high? (M); What does cross-AZ traffic cost? (S) | — |

## Cut list (from the draft)
- Dropped as duplicated elsewhere: `aws.cidr`, `aws.dns-basics` (use `cs.subnets-and-cidr`, `cs.dns-basics`, `cs.dns-records-and-caching`), `aws.sql-vs-nosql-aws` (`sql.sql-vs-nosql`), `aws.oltp-vs-olap` (`sql.oltp-vs-olap`), `aws.columnar-parquet` (`de.parquet`), `aws.scaling-vertical-horizontal` (folded into elb-overview; system-design owns theory).
- Merged: edge-location into availability-zone and cloudfront; arn into api-access; root-user + mfa + least-privilege into iam-best-practices; route-table + igw; ebs-volume-types + instance-store into ebs; s3-keys-prefixes into s3-overview; s3-static-website into static-site-design; managed-vs-self-db into rds; serverless-meaning into lambda-overview; cloudwatch metrics + alarms; ecr into ecs; eks-vs-ecs into fargate; glue-catalog + glue-etl; ml-lifecycle into sagemaker-overview; sagemaker training + endpoints; cost-levers + cost-tools; design-for-failure into well-architected; instance-profile into iam-role.
- Demoted to question-only: global-vs-regional, sso-federation/Cognito, s3-event-notifications (covered by serverless-pattern seed), queue-vs-stream-vs-topic (now a seed on event-driven-architecture and a question), ebs-volume-types detail.
- Still excluded: certification trivia, exact limits/prices, console click-paths, Lightsail/Outposts/Wavelength/Snowball, AppSync/Amplify/SES, deep Kubernetes, Redshift/EMR/Glue tuning, SageMaker algorithm catalogue, Lambda SnapStart/Graviton, placement groups, RDS Proxy, Aurora Serverless/Global, DAX, MSK/MQ, Global Accelerator, X-Ray, CDK, OpenSearch.

## Counts
- Total concepts: 117 (M1 7, M2 8, M3 7, M4 11, M5 11, M6 12, M7 8, M8 11, M9 5, M10 6, M11 7, M12 6, M13 6, M14 4, M15 8). Under the 120 cap.
- By level: B 61, I 46, A 10. Anim yes: 61 (52%), no: 56.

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
| aws.q.cloudformation-vs-terraform | CloudFormation vs Terraform. |
| aws.q.ecs-vs-eks | ECS vs EKS vs Fargate. |
| aws.q.kinesis-vs-sqs | Kinesis Data Streams vs SQS. |
| aws.q.secrets-vs-parameter-store | Secrets Manager vs SSM Parameter Store. |
| aws.q.sse-s3-vs-sse-kms | S3 SSE-S3 vs SSE-KMS vs SSE-C. |
| aws.q.s3-replication-crr-srr | Cross-region vs same-region replication. |
| aws.q.ebs-snapshot-vs-ami | EBS snapshot vs AMI. |
| aws.q.glue-vs-emr | Glue vs EMR. |
| aws.q.redshift-vs-athena | Redshift vs Athena. |
| aws.q.eventbridge-vs-sns | EventBridge vs SNS. |
| aws.q.alias-vs-cname | Route 53 Alias vs CNAME record. |
| aws.q.public-vs-private-subnet | What makes a subnet public? |
| aws.q.lambda-timeout-limit | Maximum Lambda runtime and what to do for longer jobs. |
| aws.q.vpc-peering-transitive | Is VPC peering transitive? What to use instead? |
| aws.q.s3-durability-nines | What does "11 nines of durability" mean vs availability? |
| aws.q.ri-vs-savings-plan | Reserved Instances vs Savings Plans. |
| aws.q.waf-vs-shield | WAF vs Shield. |
| aws.q.sticky-sessions | What are sticky sessions and why avoid them? |
| aws.q.imds | What is the instance metadata endpoint and why is IMDSv2 safer? |
| aws.q.global-vs-regional-services | Which AWS services are global, regional or AZ-scoped (IAM, Route 53, S3, EC2)? |
| aws.q.cognito-vs-iam-identity-center | Cognito vs IAM Identity Center vs IAM users. |
| aws.q.queue-vs-stream-vs-topic | When do you pick SQS, SNS, Kinesis or EventBridge? |
| aws.q.scale-up-vs-out | Vertical vs horizontal scaling and which AWS services enable each. |
| aws.q.gp3-vs-io2 | EBS gp3 vs io2 vs HDD volumes: when to pick each. |
| aws.q.ecr-purpose | Where do you store container images on AWS? |
| aws.q.rds-backups | RDS automated backups vs manual snapshots. |
| aws.q.dynamodb-streams | What are DynamoDB Streams used for? |

## Cross-domain id requests
- Uses `cs.subnets-and-cidr`, `cs.nat`, `cs.dns-basics`, `cs.dns-records-and-caching`, `cs.http-caching` (all present in core-cs.draft.md; if core-cs renames them, AWS prerequisites must follow).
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
