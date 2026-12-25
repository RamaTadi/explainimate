CloudTrail records every API call in your account, but a log only helps if something reads it. AWS has four security services that watch an account, each answering a different question. Interviews check that you can tell them apart.

**Amazon GuardDuty: "Is someone attacking us right now?"** It is **threat detection**. It continuously reads CloudTrail events, VPC Flow Logs (records of network connections) and DNS lookups, and compares them with known attack patterns and the account's normal behaviour. A finding looks like "an access key is being used from an unusual country" or "this server is talking to a crypto-mining pool". Nothing to install.

**Amazon Inspector: "What could be attacked?"** It is **vulnerability scanning**. It checks EC2 servers, container images and Lambda functions for software with known security flaws, which are publicly listed as CVEs (Common Vulnerabilities and Exposures), and for servers that are reachable from the internet when they should not be. A finding looks like "this image contains a library version with a known remote-code flaw".

**AWS Config: "Is everything set up the way our rules say?"** It records the **configuration** of each resource, such as a bucket's access settings or a security group's open ports, every time it changes. It keeps that history and evaluates **rules** against it. A finding looks like "bucket `reports` became public at 14:02: non-compliant". Config is about **state** (what a resource looks like); CloudTrail is about **actions** (who called which API). Together they answer "what changed, and who did it?"

**AWS Security Hub: "Show me everything in one place."** It **aggregates** findings from GuardDuty, Inspector, Config and other tools across accounts, ranks them by severity, and runs its own best-practice checks. Security teams work from this one list instead of four consoles.

A quick way to remember them:

| Service | Lens |
|---|---|
| GuardDuty | threats in activity |
| Inspector | known flaws in software |
| Config | settings vs rules, over time |
| Security Hub | all findings together |

None of them fixes problems by itself. Findings can trigger automatic responses, for example an EventBridge rule that runs a function to make a public bucket private again.

> GuardDuty detects threats from logs, Inspector scans workloads for known vulnerabilities, Config tracks resource settings over time and flags rule violations, and Security Hub collects all those findings into one prioritised view.
