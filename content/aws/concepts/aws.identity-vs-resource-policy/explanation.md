A permission in AWS can live in **two places**: on the *who* or on the *what*.

- An **identity-based policy** is attached to an identity: a user, a group or a role. It says "this identity may do these actions on these resources".
- A **resource-based policy** is attached to a resource, such as an S3 bucket (a named container of files in S3, the AWS file storage service). It says "**these identities** may do these actions on me". The best-known example is the **bucket policy**.

**The visible difference: `Principal`.** A **principal** is whoever makes the request. An identity policy has no `Principal` field, because the principal is whoever the policy is attached to. A resource policy must name it:

```json
{"Effect": "Allow",
 "Principal": {"AWS": "arn:aws:iam::111122223333:user/anna"},
 "Action": "s3:GetObject",
 "Resource": "arn:aws:s3:::photos/*"}
```

(`111122223333` is an example account number.)

**Same request, two ways.** Anna asks to read `photos/cat.jpg`:

1. Allow `s3:GetObject` attached to **anna**: allowed.
2. Nothing on anna, but the **bucket policy** allows anna: also allowed.

Inside **one account**, an Allow in either place is enough, as long as no explicit Deny matches.

**Across accounts, both must agree.** Bob works in another AWS account. The bucket policy allows bob, but bob's own account has given him no permission. The request is **denied**. Each account controls its own side: the bucket owner decides who may come in, and bob's account decides what bob may reach out to. Only when bob also gets an identity-based Allow does the read succeed.

**When to use which.**

- Identity policies: the everyday way to give your own users and roles permissions; easy to see "what can anna do?".
- Resource policies: sharing a resource with **another account** or with an AWS service, and seeing "who can reach this bucket?" in one place. Only some resources support them, such as S3 buckets, SQS queues and KMS keys.

> An identity policy is attached to the who and has no Principal; a resource policy such as a bucket policy is attached to the what and names the Principal. In one account either Allow is enough; across accounts both must allow.
