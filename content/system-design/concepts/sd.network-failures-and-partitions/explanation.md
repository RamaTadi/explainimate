A **network partition** is when the network splits a cluster into groups that can talk inside their group but not across the split. Every node keeps running. They just can't reach the other side.

Why care: partitions are the failure behind the CAP theorem and behind "split brain" outages. Interviewers expect you to know what one is and what to do about it.

**How it happens.** A switch fails, a cable between racks is cut, a firewall rule is changed, or the link between two data centres goes down. Five nodes become two groups:

```text
before:   N1 N2 N3 N4 N5        all talk to each other
during:   N1 N2 N3 | N4 N5      no messages cross the |
```

**Why it is worse than a crash.** A crashed node does nothing. In a partition both sides are alive, and clients may still reach both. Each side sees only that the other went silent, and silence looks the same as a crash.

**The danger: both sides keep writing.** A client on the left sets `x = 5`. A client on the right sets `x = 9`. Now there are two versions of the truth. If each side also picks its own leader, the node in charge of accepting writes, you get **split brain**: two leaders making conflicting decisions. When the network heals, someone's writes must be merged or thrown away.

**The common guard: a majority rule.** A side may accept writes only if it can reach more than half of all nodes, called a **majority** or **quorum**. With 5 nodes split 3 and 2:

- the 3-node side has a majority, so it keeps accepting writes;
- the 2-node side does not, so it refuses writes until the network heals, then catches up.

Two groups can never both hold more than half, so there is never more than one side writing.

**The price.** The minority side stops taking writes, even though its nodes are fine. During a partition you must choose: refuse some requests to keep data consistent, or keep answering and fix conflicts later. That choice is the CAP theorem.

> A network partition splits nodes into groups that can't reach each other while all keep running. If both sides accept writes the data diverges, so systems usually let only the side with a majority of nodes keep writing.
