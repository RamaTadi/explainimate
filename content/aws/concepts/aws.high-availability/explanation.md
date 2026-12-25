**High availability** means the app keeps serving users when parts of it fail. On AWS, the classic test is: can it survive losing a whole **Availability Zone** (AZ), one of the separate data centres in a region?

**The rule: no layer lives in only one AZ.** If the web servers or the database sit in a single AZ, that AZ's power cut is your outage. So run every layer in at least two:

```text
              load balancer (nodes in AZ a and AZ b)
             /                                    \
   AZ a: web, web                          AZ b: web, web
   AZ a: database primary  --sync copy-->  AZ b: standby
```

- **Load balancer** enabled in both AZs, so the entry point survives.
- **Auto Scaling group** spread across both AZs, so web servers run in each.
- **Database in Multi-AZ mode**: a primary in one AZ copies every write, as it happens, to a standby in the other.
- **Stateless servers**: sessions and files live in shared services, not on one machine.

**What happens when AZ a fails.**
1. The load balancer's **health checks** fail for the servers in AZ a, so all traffic goes to AZ b.
2. The database **fails over**: the standby becomes the new primary, and the database's address now points to it. The app reconnects after a short pause.
3. The Auto Scaling group sees too few healthy instances and **launches replacements** in AZ b.

Users see at most a brief pause, not an outage.

**The part people forget: spare capacity.** The surviving AZs must carry **all** the traffic. With two AZs, each must handle 100% of the load on its own, so you run twice what you need. With three AZs, each needs only half, so you run 1.5 times what you need. That is one reason many teams use three AZs.

High availability across AZs does not protect against a whole region failing; that needs a multi-region design.

> Run every layer in at least two AZs: a load balancer in each, an Auto Scaling group across them, a Multi-AZ database, stateless servers. When an AZ fails, health checks route around it, the database fails over, and the remaining AZs need enough capacity for all the traffic.
