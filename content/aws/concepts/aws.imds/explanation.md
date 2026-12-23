Every EC2 instance can ask about itself at one special address: `169.254.169.254`. This is the **instance metadata service** (IMDS). It is **link-local**: only code running on that instance can reach it.

**What it returns.** Facts about the instance, such as its ID and network settings, and, when a role is attached through an instance profile, the role's **temporary credentials**. This is where the AWS SDK gets its keys.

**Why care.** Those credentials are valuable to an attacker. "Why is IMDSv2 safer?" is a standard security question, and the attack behind it caused real breaches.

**IMDSv1: a plain GET.** Any request like this returns the keys:

```text
GET http://169.254.169.254/latest/meta-data/iam/security-credentials/app-role
```

**The attack: SSRF.** SSRF (server-side request forgery) means tricking a server into making a request the attacker chooses. Imagine an app with a feature "load an image from this URL".
1. The attacker submits the metadata URL instead of an image link.
2. The server fetches it, from inside the instance, so the address works.
3. The app returns the response: the role's keys. The attacker can now use them from anywhere until they expire.

**IMDSv2: ask for a token first.** IMDSv2 adds a session step:
1. Send a **PUT** request to `/latest/api/token` with a header saying how long the token should live. The reply is a **session token**.
2. Send every metadata request with that token in a header. Requests without a valid token are rejected.

```text
PUT /latest/api/token
    X-aws-ec2-metadata-token-ttl-seconds: 21600
GET /latest/meta-data/iam/security-credentials/app-role
    X-aws-ec2-metadata-token: <token>
```

**Why that stops SSRF.** A typical SSRF bug lets the attacker choose only the **URL** of a simple GET. They cannot switch the method to PUT or add custom headers, so they never get a token, and the forged request is refused.

**Make it count.** The protection only works if IMDSv1 is switched off: set instances to **require tokens**. Keep roles least-privilege so a leak does less damage. The SDK already uses IMDSv2, so apps rarely need changes.

> The metadata service at 169.254.169.254 gives an instance its role credentials. IMDSv1 answers a plain GET, so an SSRF bug can leak them. IMDSv2 requires a PUT for a session token sent as a header, which forged requests can't do; enforce it by requiring tokens.
