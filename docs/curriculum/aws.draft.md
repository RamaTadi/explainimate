# AWS curriculum draft (prefix `aws`)

## Audience & scope
- Serves a complete cloud beginner (fresher, bootcamp grad, or backend dev new to AWS) who must reach interview-ready on the classic "X vs Y" questions, plus a 2-4 yr engineer facing system-design-flavoured AWS rounds.
- Teaches mechanisms and mental models (what a service is for, how it behaves, how it fails), never console click-paths, CLI flags or exact pricing figures.
- Covers: global infra, IAM, EC2, EBS/EFS/S3, VPC, RDS/Aurora/DynamoDB/ElastiCache, Lambda, SQS/SNS/EventBridge, CloudFront/Route 53, ELB/ASG, CloudWatch/CloudTrail, containers and IaC basics, data/ML services at interview level (Glue, Athena, Redshift, Kinesis, SageMaker).
- Excluded: certification trivia (limits tables, SKU names), niche services (Outposts, Snowball internals, Ground Station), migration tooling detail, exact pricing, deep Kubernetes (belongs to a DevOps domain; only EKS-vs-ECS is covered), Terraform syntax.
- `content/aws` currently has only `domain.json`: no existing concepts, so every "maps to existing" is "-". The old `softTarget` of 500 concepts is far above this curated list; suggest lowering it to ~110.

## Learning path
- M1 Cloud & global infrastructure: what the cloud is, regions, AZs, shared responsibility.
- M2 IAM: who can do what; users, roles, policies, least privilege.
- M3 Compute with EC2: virtual servers, instance types, pricing models, AMIs.
- M4 Storage: block vs file vs object; EBS, EFS, S3 in depth.
- M5 Networking with VPC: private networks, subnets, routing, security groups vs NACLs.
- M6 Databases: RDS, Aurora, DynamoDB, ElastiCache, choosing a store.
- M7 Serverless & Lambda: functions, triggers, cold starts, API Gateway.
- M8 Messaging & integration: queues vs topics vs streams vs event buses.
- M9 Edge & DNS: Route 53, CloudFront.
- M10 Scaling & load balancing: ELB, Auto Scaling, high availability.
- M11 Monitoring & governance: CloudWatch, CloudTrail, Config, KMS, secrets.
- M12 Containers & delivery: ECS/EKS/Fargate, IaC, CI/CD.
- M13 Data & analytics services: Glue, Athena, Redshift, Kinesis, data lake.
- M14 ML services: SageMaker lifecycle and AI managed services.
- M15 Architecture & cost: well-architected thinking, DR, cost levers, design patterns.

Question level tags: F = fresher, M = mid, S = senior.

## Concepts

### M1 Cloud & global infrastructure
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.what-is-cloud | What cloud computing is (IaaS/PaaS/SaaS) | B | - | no | What is cloud computing? (F); IaaS vs PaaS vs SaaS with AWS examples? (F) | - |
| aws.pay-as-you-go | Pay-as-you-go and elasticity | B | aws.what-is-cloud | yes | Why is cloud cheaper for spiky workloads? (F); Scalability vs elasticity? (F) | - |
| aws.region | Regions | B | aws.what-is-cloud | yes | What is an AWS Region and how do you pick one? (F) | - |
| aws.availability-zone | Availability Zones | B | aws.region | yes | What is an AZ? Why deploy across multiple? (F); Region vs AZ vs edge location? (F) | - |
| aws.edge-location | Edge locations and the global network | B | aws.region | no | What is an edge location used for? (F) | - |
| aws.shared-responsibility | Shared responsibility model | B | aws.what-is-cloud | no | Who secures what in AWS? (F); Is patching RDS your job? (M) | - |
| aws.global-vs-regional | Global vs regional vs AZ-scoped services | I | aws.availability-zone | no | Which services are global (IAM, Route 53) vs regional? (M); Is an S3 bucket regional? (F) | - |
| aws.api-and-access | Console, CLI, SDK and everything-is-an-API | B | aws.what-is-cloud | no | Ways to interact with AWS? (F) | - |
| aws.arn | ARNs and resource naming | B | aws.api-and-access | no | What is an ARN? (F) | - |
| aws.free-tier-and-accounts | Accounts, Organizations and billing boundary | I | aws.what-is-cloud | no | Why use multiple AWS accounts? (M); What is AWS Organizations / an SCP? (M) | - |

### M2 IAM
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.iam-overview | IAM: identity and access management | B | aws.shared-responsibility | yes | What is IAM? (F); Why is IAM global? (F) | - |
| aws.root-user | Root user vs everyday users | B | aws.iam-overview | no | Why not use the root account day to day? (F) | - |
| aws.iam-user | IAM users, groups and credentials | B | aws.iam-overview | no | IAM user vs group? (F); Access keys vs password? (F) | - |
| aws.iam-policy | IAM policies (JSON allow/deny) | B | aws.iam-user | yes | What does an IAM policy contain? (F); Explicit deny vs implicit deny? (M) | - |
| aws.iam-role | IAM roles and temporary credentials | B | aws.iam-policy | yes | IAM role vs user? (F); Why use a role for EC2 instead of keys? (F) | - |
| aws.iam-policy-evaluation | How a request is evaluated (allow/deny logic) | I | aws.iam-policy | yes | What wins: allow or deny? (M); How do identity and resource policies combine? (M) | - |
| aws.identity-vs-resource-policy | Identity-based vs resource-based policies | I | aws.iam-policy | no | Identity vs resource policy; when use bucket policy? (M) | - |
| aws.trust-policy-assume-role | Trust policies and assuming a role (STS) | I | aws.iam-role | yes | What is a trust policy? (M); How does cross-account access work? (M) | - |
| aws.least-privilege | Least privilege | B | aws.iam-policy | no | What is least privilege? (F); How would you tighten an over-broad policy? (M) | - |
| aws.mfa | MFA and credential hygiene | B | aws.iam-user | no | How do you secure the root account? (F) | - |
| aws.sso-federation | SSO, federation and Cognito at a glance | I | aws.iam-role | no | IAM Identity Center vs IAM users? (M); Cognito vs IAM? (M) | - |

### M3 Compute with EC2
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.ec2-overview | EC2: virtual servers in the cloud | B | aws.availability-zone | yes | What is EC2? (F); Is EC2 IaaS or PaaS? (F) | - |
| aws.ami | AMIs (machine images) | B | aws.ec2-overview | yes | What is an AMI? (F); How do you replicate a configured server? (F) | - |
| aws.instance-types | Instance families and sizing | B | aws.ec2-overview | no | What do t3 / c5 / r5 / m5 families mean? (F); How pick an instance type? (M) | - |
| aws.ec2-lifecycle | Instance states: stop, terminate, hibernate | B | aws.ec2-overview | yes | Stop vs terminate? (F); What happens to data on stop? (F) | - |
| aws.ec2-pricing | On-Demand, Reserved, Spot, Savings Plans | B | aws.ec2-overview | no | On-Demand vs Reserved vs Spot? (F); When is Spot a bad idea? (M) | - |
| aws.user-data | User data and bootstrapping | B | aws.ec2-overview | no | What is user data? (F) | - |
| aws.key-pairs-ssh | Key pairs and connecting to instances | B | aws.ec2-overview | no | How do you SSH into an instance? (F); Lost key pair, now what? (M) | - |
| aws.elastic-ip | Public IP vs Elastic IP | B | aws.ec2-overview | no | Public IP vs Elastic IP? (F) | - |
| aws.instance-profile | Instance profiles (roles on EC2) | I | aws.iam-role, aws.ec2-overview | no | How should an app on EC2 call S3 securely? (F) | - |

### M4 Storage
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.block-file-object | Block vs file vs object storage | B | aws.what-is-cloud | yes | S3 vs EBS vs EFS? (F); Block vs object storage? (F) | - |
| aws.ebs | EBS volumes | B | aws.block-file-object, aws.ec2-overview | yes | What is EBS? (F); Can EBS attach to many instances? (M) | - |
| aws.ebs-volume-types | EBS volume types (gp vs io vs HDD) | I | aws.ebs | no | gp3 vs io2? (M); When choose HDD volumes? (M) | - |
| aws.ebs-snapshot | EBS snapshots and backups | B | aws.ebs | yes | How do you back up an EBS volume? (F); Are snapshots incremental? (M) | - |
| aws.instance-store | Instance store (ephemeral) vs EBS | B | aws.ebs | no | Instance store vs EBS? (F) | - |
| aws.efs | EFS shared file system | B | aws.block-file-object | no | What is EFS and when use it over EBS? (F) | - |
| aws.s3-overview | S3 buckets and objects | B | aws.block-file-object | yes | What is S3? (F); Is S3 a file system? (F) | - |
| aws.s3-keys-prefixes | Keys, prefixes and the flat namespace | B | aws.s3-overview | no | Does S3 have folders? (F) | - |
| aws.s3-storage-classes | S3 storage classes | B | aws.s3-overview | no | Standard vs IA vs Glacier? (F); Intelligent-Tiering use? (M) | - |
| aws.s3-lifecycle | S3 lifecycle rules | I | aws.s3-storage-classes | yes | How do you auto-archive old logs? (F) | - |
| aws.s3-versioning | S3 versioning and delete markers | B | aws.s3-overview | yes | What does versioning protect against? (F); What is MFA delete? (M) | - |
| aws.s3-consistency-durability | S3 durability vs availability, consistency | I | aws.s3-overview, aws.availability-zone | no | Durability vs availability? (M); Is S3 strongly consistent? (M) | - |
| aws.s3-access-control | Bucket policies, ACLs, Block Public Access | B | aws.s3-overview, aws.identity-vs-resource-policy | no | How do you make a bucket private? (F); Bucket policy vs ACL? (M) | - |
| aws.s3-presigned-url | Presigned URLs | I | aws.s3-access-control | yes | How share a private object temporarily? (F) | - |
| aws.s3-static-website | Hosting a static website on S3 | B | aws.s3-access-control | no | How host a static site on AWS? (F) | - |
| aws.s3-event-notifications | S3 event notifications | I | aws.s3-overview | no | How trigger code on upload? (F) | - |

### M5 Networking with VPC
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.vpc | VPC: your private network | B | aws.region | yes | What is a VPC? (F) | - |
| aws.cidr | CIDR blocks and IP ranges | B | aws.vpc | yes | What does 10.0.0.0/16 mean? (F); How many IPs in a /24? (F) | - |
| aws.subnet | Subnets (public vs private) | B | aws.vpc, aws.cidr | yes | Public vs private subnet? (F); Can a subnet span AZs? (F) | - |
| aws.route-table | Route tables | B | aws.subnet | yes | What makes a subnet public? (F) | - |
| aws.internet-gateway | Internet gateway | B | aws.route-table | yes | What does an IGW do? (F) | - |
| aws.nat-gateway | NAT gateway | B | aws.internet-gateway | yes | NAT gateway vs internet gateway? (F); Why must it sit in a public subnet? (M) | - |
| aws.security-group | Security groups | B | aws.subnet | yes | What is a security group? (F); Are SGs stateful? (F) | - |
| aws.nacl | Network ACLs | B | aws.security-group | yes | Security group vs NACL? (F); Stateful vs stateless? (F) | - |
| aws.vpc-peering | VPC peering | I | aws.vpc | no | How connect two VPCs? (F); Is peering transitive? (M) | - |
| aws.vpc-endpoints | VPC endpoints (gateway and interface) | I | aws.route-table | yes | How reach S3 without the internet? (M); Gateway vs interface endpoint? (M) | - |
| aws.vpn-direct-connect | Site-to-site VPN and Direct Connect | I | aws.vpc | no | VPN vs Direct Connect? (F) | - |
| aws.three-tier-vpc | Reference design: public/private three-tier VPC | I | aws.nat-gateway | yes | Design a VPC for a web app + DB. (M) | - |

### M6 Databases
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.managed-vs-self-db | Managed database vs DB on EC2 | B | aws.ec2-overview | no | Why RDS instead of MySQL on EC2? (F) | - |
| aws.rds | RDS basics | B | aws.managed-vs-self-db, aws.subnet | yes | What is RDS and which engines? (F) | - |
| aws.rds-multi-az | RDS Multi-AZ | B | aws.rds | yes | What is Multi-AZ? (F); Multi-AZ vs read replica? (F) | - |
| aws.rds-read-replica | RDS read replicas | B | aws.rds | yes | When use read replicas? (F); Is replication sync or async? (M) | - |
| aws.aurora | Aurora architecture | I | aws.rds-multi-az | yes | Aurora vs RDS? (F); Why is Aurora failover fast? (M) | - |
| aws.sql-vs-nosql-aws | Relational vs NoSQL: choosing | B | aws.rds | no | RDS vs DynamoDB? (F) | - |
| aws.dynamodb-overview | DynamoDB tables, items, attributes | B | aws.sql-vs-nosql-aws | yes | What is DynamoDB? (F) | - |
| aws.dynamodb-keys | Partition key and sort key | B | aws.dynamodb-overview | yes | Partition key vs sort key? (F); What is a hot partition? (M) | - |
| aws.dynamodb-capacity | On-demand vs provisioned capacity (RCU/WCU) | I | aws.dynamodb-keys | no | On-demand vs provisioned? (M) | - |
| aws.dynamodb-query-scan | Query vs Scan | B | aws.dynamodb-keys | yes | Query vs Scan? (F) | - |
| aws.dynamodb-indexes | LSI and GSI | I | aws.dynamodb-keys | yes | GSI vs LSI? (M) | - |
| aws.elasticache | ElastiCache (Redis, Memcached) | B | aws.sql-vs-nosql-aws | yes | Why add a cache? (F); Redis vs Memcached? (F) | - |
| aws.db-choice-map | Picking a database service | I | aws.aurora, aws.dynamodb-overview, aws.elasticache | no | Which AWS DB for graph / time-series / documents? (M) | - |

### M7 Serverless & Lambda
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.serverless-meaning | What "serverless" means | B | aws.ec2-overview | no | What is serverless? (F); EC2 vs Lambda? (F) | - |
| aws.lambda-overview | Lambda functions and the execution model | B | aws.serverless-meaning, aws.iam-role | yes | What is Lambda? (F); How is it billed? (F) | - |
| aws.lambda-triggers | Event sources and invocation types | B | aws.lambda-overview | yes | Sync vs async invocation? (M); Which services trigger Lambda? (F) | - |
| aws.lambda-cold-start | Cold starts and execution environment reuse | I | aws.lambda-overview | yes | What is a cold start and how reduce it? (F) | - |
| aws.lambda-limits-concurrency | Timeout, memory and concurrency | I | aws.lambda-overview | yes | Max Lambda duration? (F); Reserved vs provisioned concurrency? (M) | - |
| aws.lambda-in-vpc | Lambda in a VPC | I | aws.lambda-overview, aws.nat-gateway | no | Why can't my VPC Lambda reach the internet? (M) | - |
| aws.lambda-error-handling | Retries, DLQs and idempotency | I | aws.lambda-triggers, aws.sqs-dlq | no | What happens when async Lambda fails? (M) | - |
| aws.api-gateway | API Gateway | B | aws.lambda-overview | yes | What does API Gateway do? (F); REST vs HTTP API? (M) | - |
| aws.step-functions | Step Functions | I | aws.lambda-triggers | yes | When use Step Functions vs chaining Lambdas? (M) | - |
| aws.serverless-pattern | Reference design: S3 -> Lambda -> DynamoDB | I | aws.lambda-triggers, aws.dynamodb-overview | yes | Design an image-upload thumbnailer. (M) | - |

### M8 Messaging & integration
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.decoupling | Why decouple with messages | B | aws.what-is-cloud | yes | Tight vs loose coupling? (F) | - |
| aws.sqs | SQS queues | B | aws.decoupling | yes | What is SQS? (F); Standard vs FIFO? (F) | - |
| aws.sqs-visibility-timeout | Visibility timeout and long polling | I | aws.sqs | yes | What is visibility timeout? (M); Short vs long polling? (M) | - |
| aws.sqs-dlq | Dead-letter queues | I | aws.sqs | yes | What is a DLQ? (F) | - |
| aws.sns | SNS topics and fan-out | B | aws.decoupling | yes | What is SNS? (F); SQS vs SNS? (F) | - |
| aws.sns-sqs-fanout | SNS + SQS fan-out pattern | I | aws.sns, aws.sqs | yes | How send one event to many consumers reliably? (M) | - |
| aws.eventbridge | EventBridge event bus and rules | I | aws.sns | yes | EventBridge vs SNS? (M) | - |
| aws.kinesis-streams | Kinesis Data Streams | I | aws.sqs | yes | Kinesis vs SQS? (F); What is a shard? (M) | - |
| aws.queue-vs-stream-vs-topic | Choosing SQS vs SNS vs Kinesis vs EventBridge | I | aws.sqs, aws.sns, aws.kinesis-streams, aws.eventbridge | no | When pick each? (M) | - |

### M9 Edge & DNS
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.dns-basics | DNS refresher: name to IP | B | aws.what-is-cloud | yes | How does DNS resolve a name? (F) | - |
| aws.route53 | Route 53 hosted zones and records | B | aws.dns-basics | no | What is Route 53? (F); A vs CNAME vs Alias? (F) | - |
| aws.route53-routing | Routing policies (simple, weighted, latency, failover, geo) | I | aws.route53 | yes | Latency vs geolocation routing? (M); How do you do failover with Route 53? (M) | - |
| aws.cloudfront | CloudFront CDN | B | aws.edge-location, aws.s3-overview | yes | What is CloudFront? (F); Why use a CDN? (F) | - |
| aws.cloudfront-caching | TTL, invalidation and cache keys | I | aws.cloudfront | yes | How do you update a cached file? (M) | - |
| aws.cloudfront-oac | Securing S3 behind CloudFront (OAC), HTTPS, WAF | I | aws.cloudfront, aws.s3-access-control | no | How keep the bucket private but serve via CDN? (M) | - |

### M10 Scaling & load balancing
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.scaling-vertical-horizontal | Vertical vs horizontal scaling | B | aws.ec2-overview | yes | Scale up vs scale out? (F) | - |
| aws.elb-overview | Elastic Load Balancing | B | aws.scaling-vertical-horizontal, aws.subnet | yes | What does a load balancer do? (F) | - |
| aws.alb-vs-nlb | ALB vs NLB vs GLB | B | aws.elb-overview | no | ALB vs NLB? (F); Layer 7 vs layer 4? (M) | - |
| aws.target-groups-health | Target groups and health checks | I | aws.elb-overview | yes | What happens when a target fails the check? (M) | - |
| aws.asg | Auto Scaling groups | B | aws.elb-overview, aws.ami | yes | What is an ASG? (F); Launch template? (M) | - |
| aws.asg-scaling-policies | Target tracking, step and scheduled scaling | I | aws.asg | yes | Dynamic vs scheduled scaling? (M) | - |
| aws.high-availability | High availability across AZs | B | aws.availability-zone, aws.asg | yes | How make an app survive an AZ failure? (F) | - |

### M11 Monitoring & governance
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.cloudwatch-metrics | CloudWatch metrics and dashboards | B | aws.ec2-overview | no | What is CloudWatch? (F); Default vs custom metrics (e.g. memory)? (M) | - |
| aws.cloudwatch-alarms | CloudWatch alarms | B | aws.cloudwatch-metrics | yes | How alert on high CPU? (F) | - |
| aws.cloudwatch-logs | CloudWatch Logs | B | aws.cloudwatch-metrics | no | Where do Lambda logs go? (F) | - |
| aws.cloudtrail | CloudTrail audit logs | B | aws.iam-overview | no | CloudWatch vs CloudTrail? (F) | - |
| aws.kms | KMS keys and envelope encryption | I | aws.iam-policy | yes | What is KMS? (M); Envelope encryption? (S) | - |
| aws.secrets-parameter-store | Secrets Manager vs Parameter Store | I | aws.kms | no | Where store DB passwords? (F); Secrets Manager vs SSM Parameter Store? (M) | - |

### M12 Containers & delivery
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.containers-vs-vms | Containers vs VMs | B | aws.ec2-overview | yes | Container vs VM? (F) | - |
| aws.ecr | ECR image registry | I | aws.containers-vs-vms | no | Where store Docker images on AWS? (F) | - |
| aws.ecs-overview | ECS clusters, task definitions, services | I | aws.ecr | yes | What is ECS? (F); Task vs service? (M) | - |
| aws.fargate | Fargate vs EC2 launch type | I | aws.ecs-overview | no | Fargate vs EC2 for ECS? (M) | - |
| aws.eks-vs-ecs | EKS vs ECS | I | aws.ecs-overview | no | ECS vs EKS? (F) | - |
| aws.cloudformation | Infrastructure as Code with CloudFormation | I | aws.ec2-overview | yes | What is IaC? (F); CloudFormation vs Terraform? (M) | - |
| aws.ci-cd-services | CodeCommit/CodeBuild/CodePipeline/CodeDeploy flow | I | aws.ec2-overview | yes | How build a CI/CD pipeline on AWS? (M) | - |
| aws.deployment-strategies | Rolling, blue/green and canary deploys | I | aws.asg, aws.ci-cd-services | yes | Blue/green vs rolling? (M) | - |

### M13 Data & analytics services
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.oltp-vs-olap | OLTP vs OLAP on AWS | B | aws.rds | no | OLTP vs OLAP; which service for each? (F) | - |
| aws.data-lake | Data lake on S3 | I | aws.s3-overview, aws.oltp-vs-olap | yes | What is a data lake vs data warehouse? (F) | - |
| aws.columnar-parquet | Columnar formats and partitioning (Parquet) | I | aws.data-lake | yes | Why Parquet over CSV for analytics? (M) | - |
| aws.glue-catalog | Glue Data Catalog and crawlers | I | aws.data-lake | no | What does Glue do? (F) | - |
| aws.glue-etl | Glue ETL jobs | I | aws.glue-catalog | yes | ETL vs ELT? (F); Glue vs EMR? (M) | - |
| aws.athena | Athena: SQL on S3 | B | aws.glue-catalog | yes | What is Athena and how is it billed? (F); How cut Athena cost? (M) | - |
| aws.redshift | Redshift data warehouse | I | aws.oltp-vs-olap | yes | Redshift vs RDS? (F); What is columnar/MPP? (M) | - |
| aws.kinesis-firehose | Kinesis Data Firehose and Data Analytics | I | aws.kinesis-streams, aws.data-lake | yes | Streams vs Firehose? (M) | - |
| aws.streaming-pipeline | Reference design: real-time analytics pipeline | I | aws.kinesis-firehose, aws.athena | yes | Design clickstream analytics. (M) | - |

### M14 ML services
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.ml-lifecycle-aws | ML lifecycle mapped to AWS services | B | aws.data-lake | yes | Steps to take a model from data to production? (F) | - |
| aws.ai-managed-services | Managed AI APIs (Rekognition, Comprehend, Textract, Polly...) | B | aws.ml-lifecycle-aws | no | When use Rekognition instead of training? (F) | - |
| aws.sagemaker-overview | SageMaker overview | B | aws.ml-lifecycle-aws | yes | What is SageMaker? (F) | - |
| aws.sagemaker-training | Training jobs and data in S3 | I | aws.sagemaker-overview | yes | How does a training job run? (M) | - |
| aws.sagemaker-endpoints | Real-time, batch and async inference | I | aws.sagemaker-training | yes | Real-time endpoint vs batch transform? (M) | - |
| aws.bedrock | Bedrock and foundation models (overview) | I | aws.ai-managed-services | no | What is Bedrock vs SageMaker? (M) | - |

### M15 Architecture & cost
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| aws.well-architected | Well-Architected pillars | B | aws.high-availability | no | Name the pillars. (F) | - |
| aws.design-for-failure | Design for failure and loose coupling | I | aws.decoupling | yes | What does "everything fails" mean in AWS design? (M) | - |
| aws.rto-rpo | RTO and RPO | I | - | no | RTO vs RPO? (F) | - |
| aws.dr-strategies | Backup-restore, pilot light, warm standby, multi-site | I | aws.rto-rpo | yes | Pilot light vs warm standby? (M) | - |
| aws.cost-levers | Cost optimisation levers | B | aws.ec2-pricing | no | How reduce an AWS bill? (F) | - |
| aws.cost-tools | Cost Explorer, Budgets, tagging | I | aws.cost-levers | no | How track spend per team? (M) | - |
| aws.three-tier-web-app | Reference design: scalable three-tier web app | I | aws.three-tier-vpc, aws.asg, aws.rds-multi-az, aws.cloudfront | yes | Design a highly available web app. (M) | - |
| aws.static-site-design | Reference design: global static site | B | aws.s3-static-website, aws.cloudfront, aws.route53 | yes | Host a static site globally. (F) | - |

## Cut list
- Certification trivia (service quotas, exact limits, SKU lists): memorisation, not understanding.
- Exact prices and free-tier numbers: change often.
- Console click-paths and CLI command syntax: owner asked for mechanism only.
- Lightsail, Outposts, Wavelength, Local Zones, Ground Station, Snowball internals: rarely asked.
- AWS Backup, Control Tower, Service Catalog, Systems Manager (beyond Session Manager and Parameter Store): ops detail beyond interview level; add later if wanted.
- AppSync/GraphQL, Amplify, Cognito internals, SES/Pinpoint, Connect: product-specific, low interview frequency.
- Deep Kubernetes/Docker: belongs to a DevOps domain; only EKS-vs-ECS and containers-vs-VMs kept.
- Redshift internals (WLM, vacuum), EMR tuning, Glue job tuning, SageMaker algorithm catalogue and hyperparameter tuning: too deep.
- Lambda SnapStart, Graviton, Nitro hypervisor details: implementation trivia.
- IAM policy variables/conditions deep dive: only touched inside iam-policy and iam-policy-evaluation.
- Generic networking (TCP/IP, HTTP, TLS theory): assumed from the networking domain; aws.dns-basics and aws.cidr are kept as brief AWS-framed refreshers (cross-domain owner may own full versions).
- Deferred senior/Advanced candidates (cut to stay near 140; add later as level A if wanted): permission boundaries/SCPs, placement groups, Transit Gateway, RDS Proxy, Aurora Serverless/Global, DynamoDB data modeling and DAX, SQS FIFO internals, delivery semantics/idempotency, MSK/MQ, Global Accelerator, ASG lifecycle hooks, X-Ray, CDK, Redshift distribution keys, OpenSearch, SageMaker Pipelines/Monitor/Feature Store, data-transfer costs, event-driven and multi-region designs. The draft therefore has no level-A concepts; Fresher/Mid depth is deliberately the focus.
- Folded into questions-only or into parent concepts: instance metadata, S3 multipart/replication/encryption, VPC Flow Logs, bastion, RDS backups/security, DynamoDB streams/consistency, Config, GuardDuty family, Beanstalk, EMR, ACM, WAF/Shield, sticky sessions, ALB routing, cache patterns, HA-vs-FT.
- Generic SQL/NoSQL theory and caching theory: owned by DB/system-design domains; AWS concepts here only map them to services.

## Counts
- Total concepts: 140
- By level: B 79, I 61, A 0
- anim yes: 84 (60%); anim no: 56
- Existing content mapped: none (content/aws is empty besides domain.json); suggest lowering softTarget.concepts from 500 to ~140.

## Questions-only items
| slug | question |
|---|---|
| aws.q.s3-vs-ebs-vs-efs | Compare S3, EBS and EFS: access method, scope (AZ vs region), sharing, typical use. |
| aws.q.sg-vs-nacl | Security group vs NACL: level (instance/subnet), stateful vs stateless, allow-only vs allow+deny. |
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
