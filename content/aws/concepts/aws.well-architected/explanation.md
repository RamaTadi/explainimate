The **AWS Well-Architected Framework** is AWS's checklist for reviewing a cloud design. It groups its questions into six **pillars**, each a quality a good system needs.

Why care: "Name the Well-Architected pillars" is a classic fresher question, and "What does everything fails mean?" follows right after.

**The six pillars.**

| pillar | the question it asks |
|---|---|
| Operational excellence | Can we run, monitor and safely change it? |
| Security | Are data and access protected? |
| Reliability | Does it recover from failures? |
| Performance efficiency | Are we using the right resources as load changes? |
| Cost optimization | Are we paying only for what adds value? |
| Sustainability | Are we wasting energy and hardware? |

A **review** goes through each pillar's questions for one workload and turns weak answers into a list of fixes.

**A sample review.** A web app runs on **one** EC2 instance with **one** RDS database, both in one Availability Zone (AZ, an isolated data centre in a region). Security and cost look fine. Reliability fails: each of those is a **single point of failure**, one part whose failure takes the whole app down. If the instance crashes or the AZ has an outage, users see nothing.

**Design for failure.** The framework's core attitude is to assume that everything fails eventually: instances, disks, whole AZs. So you design for it:

```text
before: users -> EC2 (AZ a) -> RDS (AZ a)
after:  users -> load balancer -> EC2 in AZ a + EC2 in AZ b
                                  (Auto Scaling replaces failures)
              -> RDS Multi-AZ: standby in AZ b takes over
```

Now losing one instance, or a whole AZ, leaves the app running, and recovery is automatic.

**Pillars trade off.** The fix doubles some servers, so reliability rises and cost rises too. The review makes such trade-offs a choice, not an accident.

> The six pillars are operational excellence, security, reliability, performance efficiency, cost optimization and sustainability. Design for failure means assuming any instance or AZ will fail and removing single points of failure, for example with instances in two AZs behind a load balancer and Multi-AZ RDS.
