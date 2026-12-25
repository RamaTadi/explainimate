Every AWS resource has a **scope**: the area it belongs to. It is either **global** (the whole account), **regional** (one Region) or **AZ-scoped** (one Availability Zone).

Why care: the scope tells you what survives a failure, what you must make redundant yourself, and why some "move it over there" requests fail.

| Scope | Examples | What it means |
|---|---|---|
| Global | IAM (users and permissions), Route 53 (DNS), CloudFront (caching) | one setup, the same in every Region |
| Regional | S3 buckets, DynamoDB tables, SQS queues, Lambda functions | lives in one Region; AWS keeps it running across that Region's AZs |
| AZ-scoped | EC2 instances (virtual servers), EBS volumes (their disks) | lives in exactly one AZ |

**The example.** You create an EBS volume, a virtual disk, in `ap-south-1a`. Later you launch a server in `ap-south-1b` and try to attach the disk. It fails: an EBS volume can attach only to a server in its own AZ. The fix is to take a **snapshot**, a backup copy that is stored at the Region level, and create a new volume from it in `ap-south-1b`.

**Why scopes matter for failures.**
- **AZ-scoped**: if `ap-south-1a` goes dark, its servers and volumes go with it. Surviving that is *your* job: run servers in two or more AZs.
- **Regional**: AWS already spreads the service over several AZs. An S3 bucket keeps working when one AZ fails, with no extra work from you. It does not survive the whole Region failing.
- **Global**: there is one copy of the setup for the account. An IAM user you create can sign in no matter which Region you then work in.

**A common gotcha.** S3 bucket *names* are unique across all of AWS, and the S3 console lists buckets from every Region together, so S3 looks global. It is not: every bucket lives in the one Region you chose, and its data stays there.

**Rule of thumb.** Before you build, ask each resource "what is your scope?" AZ-scoped means you design the redundancy; regional means AWS does it within the Region.

> AWS services are global (IAM, Route 53, CloudFront), regional (S3, DynamoDB, SQS, Lambda: spread across AZs by AWS) or AZ-scoped (EC2 instances, EBS volumes: I must spread them across AZs myself). An EBS volume attaches only within its AZ.
