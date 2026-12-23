**CI/CD** is the habit of letting a machine build, test and release every code change. **CI** (continuous integration) means every commit is built and tested automatically. **CD** (continuous delivery) means every commit that passes is automatically made ready to release; in continuous *deployment* it even goes live with no human step.

Why care: without it, releases are manual, rare and risky. "How would you build a CI/CD pipeline on AWS?" is a common question, and it has a standard shape.

**Three AWS services, three jobs.**

- **CodePipeline** is the conveyor belt. It watches your Git repository and, on every commit, moves the code through a list of **stages** in order: source, build, deploy. It passes the output of each stage, an **artifact** (a packaged build, stored in S3), to the next.
- **CodeBuild** does the work inside the build stage. It starts a fresh container, runs the commands in your `buildspec.yml`, then throws the container away. You pay only for build minutes.
- **CodeDeploy** puts the artifact onto your servers: EC2 instances, ECS services or Lambda functions. It can update them gradually and roll back if something goes wrong.

```yaml
# buildspec.yml (simplified)
version: 0.2
phases:
  build:
    commands:
      - pip install -r requirements.txt
      - pytest                 # a failing test fails the build
      - zip -r app.zip .
artifacts:
  files: [app.zip]
```

**Following one commit.** You push. CodePipeline starts. CodeBuild installs, tests and packages. If a test fails, the stage turns red and the pipeline **stops**: nothing broken is deployed. If it passes, CodeDeploy installs the build on a **staging** environment, a copy of production for final checks. Then a **gate**: a manual approval, or automated checks, before CodeDeploy releases to **production**.

**Why this shape works.** Every change takes the same path, so releases become boring and frequent. Bugs are caught minutes after the commit that caused them. Production is only ever touched by the pipeline, never by hand.

Many teams use GitHub Actions or Jenkins instead. The shape, source, build and test, staging, gate, production, stays the same.

> CI builds and tests every commit; CD releases what passes. On AWS, CodePipeline orchestrates the stages, CodeBuild runs build and test commands in a fresh container, and CodeDeploy rolls the artifact out to EC2, ECS or Lambda, with a failed test stopping the pipeline and an approval gate before production.
