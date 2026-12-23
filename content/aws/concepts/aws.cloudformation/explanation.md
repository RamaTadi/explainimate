**Infrastructure as Code** (IaC) means you describe your cloud setup, servers, firewalls, buckets, in a text file, and a tool builds it for you. **CloudFormation** is AWS's built-in IaC service.

Why care: clicking in the AWS console works once. But then dev, test and production slowly differ, nobody remembers which setting was changed, and rebuilding after a mistake takes days. "What is IaC and why use it?" is a standard question.

**The template.** A **template** is a YAML or JSON file listing the resources you want and their settings. It says *what* should exist, not the steps to create it.

```yaml
Resources:
  WebSG:                        # a firewall (security group)
    Type: AWS::EC2::SecurityGroup
  WebServer:
    Type: AWS::EC2::Instance
    Properties:
      InstanceType: t3.micro
      SecurityGroupIds: [!Ref WebSG]
```

**The stack.** You hand the template to CloudFormation and it creates a **stack**: the group of resources built from that template. It reads the references between them. `!Ref WebSG` means "the ID of WebSG", so the security group is created first and the server second. Independent resources are created in parallel.

**Changing it.** You edit the template, say `t3.micro` becomes `t3.small`, and ask for a **change set**: a preview of exactly what will be added, modified or replaced. You review it, then execute it. If any step fails, CloudFormation **rolls back** the stack to its last working state.

**Deleting it.** Delete the stack and every resource it created is removed. Nothing is left behind and forgotten, still costing money.

**What you gain.**
- **Repeatable**: the same template builds identical dev, test and prod stacks.
- **Reviewable**: infrastructure changes go through Git and pull requests like code.
- **Recoverable**: a lost environment is rebuilt from the file.

The main rule: once a stack owns a resource, change it only through the template. Changes made by hand in the console are invisible to the template and cause surprises later.

> Infrastructure as Code describes cloud resources in a versioned file. CloudFormation turns a template into a stack, creating resources in dependency order, previews edits as change sets, rolls back failures and deletes everything together. That makes environments repeatable, reviewable and rebuildable.
