Everything you do on AWS is a call to its **API** (application programming interface): a request sent over HTTPS that says "do this action on this resource". The Console, the CLI and the SDKs are three ways to send those requests.

Why care: interviewers ask "how do you interact with AWS?" and "what is an ARN?", and ARNs appear in every permission rule you will write.

**Three doors, one API.**
- **Console**: the website. Clicking "Create bucket" sends an API request for you.
- **CLI** (command line interface): commands typed in a terminal, good for quick tasks and scripts.
- **SDK** (software development kit): a library your code uses, such as **boto3** for Python.

These two lines make the same API call, `ListBuckets`:

```
aws s3 ls                                    # CLI
boto3.client("s3").list_buckets()           # Python SDK
```

Every request is **signed** with your credentials, a cryptographic signature proving who sent it. AWS checks the signature and your permissions, then does the work. That is why the three doors behave the same: they all end at the same checks.

**ARNs: one name for each resource.** An **ARN** (Amazon Resource Name) uniquely identifies a resource across all of AWS. It is a list of parts joined by colons:

```
arn:aws:dynamodb:ap-south-1:123456789012:table/orders
 │   │     │         │           │           └ resource: the table "orders"
 │   │     │         │           └ account ID (12 digits)
 │   │     │         └ Region
 │   │     └ service
 │   └ partition: "aws" for the normal Regions
 └ always "arn"
```

Some parts are left **empty** when they do not apply:
- `arn:aws:iam::123456789012:user/alice`: no Region, because IAM is global.
- `arn:aws:s3:::photos-bucket`: no Region and no account, because bucket names are unique across all of AWS.

**Where you will use them.** Permission rules name resources by ARN, for example "allow reading `arn:aws:s3:::photos-bucket/*`". Logs and error messages also show ARNs, so reading one tells you the service, Region and account at a glance.

**Rule of thumb.** Use the Console to explore, the CLI for one-off tasks, and an SDK or infrastructure code for anything repeatable.

> The Console, CLI and SDKs all call the same signed HTTPS API, so they share the same permission checks. An ARN uniquely names a resource as arn:partition:service:region:account:resource, with region or account left empty for global or globally named resources like IAM or S3 buckets.
