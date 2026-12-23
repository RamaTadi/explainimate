CloudFormation templates are long YAML with no loops or functions. Two popular tools improve on that.

Why care: "CloudFormation vs Terraform?" is common, and strong answers mention **state** and **drift**.

**CDK: code that compiles into a template.** With the AWS **CDK** (Cloud Development Kit) you describe infrastructure in Python or TypeScript.

```python
for name in ["orders", "payments", "emails"]:
    sqs.Queue(self, f"{name}-queue")
```

`cdk synth` turns this into a CloudFormation template with three queues. `cdk deploy` hands it to CloudFormation, which still creates, orders and rolls back. So CDK adds loops, functions and reusable building blocks with safe defaults, but stays AWS-only.

**Terraform: its own engine and a state file.** **Terraform** uses its own language, HCL. It skips CloudFormation and calls cloud APIs directly through plug-ins called **providers**: AWS, Azure, GitHub and many more. It records what it created in a **state file**, usually stored in S3 with a lock so two people cannot apply at once. `terraform plan` compares the code, the state and the real cloud, and shows the difference. `terraform apply` makes the cloud match the code.

**Drift.** **Drift** means a real resource no longer matches the code. Usually someone edited it by hand. Say an engineer opens port 22 on a security group in the console to debug, and forgets. The code still says "port 443 only".

- **Terraform** reads the real resource on every `plan`, so the next plan shows the extra port as a change and `apply` removes it.
- **CloudFormation** (and so CDK) offers **drift detection**: it compares each resource with the template and marks changed ones as *drifted*. You then decide: undo the hand edit, or write it into the template.

Prevent it with a rule: managed resources change only through code and the pipeline, with read-only console access in production and scheduled drift checks.

| | CloudFormation | CDK | Terraform |
|---|---|---|---|
| you write | YAML/JSON | Python, TypeScript… | HCL |
| who calls AWS | CloudFormation | CloudFormation | Terraform |
| tracks state | AWS, in the stack | AWS, in the stack | your state file |
| clouds | AWS | AWS | many |

> CDK compiles code into CloudFormation templates; Terraform has its own engine, many providers and a state file to store and lock. Drift is real resources diverging from code, usually via console edits: detect it with drift detection or plan, prevent it by changing infrastructure only through code.
