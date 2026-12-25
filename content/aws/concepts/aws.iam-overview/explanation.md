**IAM** (Identity and Access Management) is the AWS service that answers two questions for every request: **who are you**, and **are you allowed to do this**?

Why care: every AWS action, from a console click to a line of code, passes through IAM. "What is IAM?" opens most AWS security interviews, and the shared responsibility model puts IAM settings on your side.

**Every request says three things.** Who is asking (the **principal**, such as the user `alice`), what they want to do (the **action**, such as `s3:GetObject`, reading a file from S3), and on what (the **resource**, named by its ARN).

```
who:      alice
action:   s3:GetObject
resource: arn:aws:s3:::photos/cat.jpg
```

**Two gates, in order.**
1. **Authentication: who are you?** The request is signed with alice's credentials. AWS checks the signature. A bad or missing signature stops here.
2. **Authorization: may you do this?** AWS looks at the **policies**, documents of permission rules attached to alice, for one that allows `s3:GetObject` on that file. If one does, the request goes through.

**Denied by default.** If no policy allows an action, the answer is no. Say alice's only policy lets her read photos. She tries `s3:DeleteObject`: her identity is fine, so she passes gate one, but nothing allows deleting, so gate two refuses. You never list what someone *cannot* do; you list what they *can*.

**Two useful facts.**
- IAM is **global**: users, roles and policies are the same in every Region.
- IAM itself costs nothing; you pay only for what the allowed requests use.

**The identities IAM manages** are users (a person or program with long-term credentials), groups (collections of users), and roles (identities that programs or people take on for a short time). Later concepts cover each one and how policies are written.

**Rule of thumb.** When something gets "access denied", ask which gate failed: an authentication error means bad credentials; an authorization error means no policy allows that action on that resource.

> IAM is the global AWS service that authenticates every request (who is calling, checked by signature) and authorizes it (does a policy allow this action on this resource). Everything is denied by default unless a policy explicitly allows it.
