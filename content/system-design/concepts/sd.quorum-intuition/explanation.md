A **quorum** is the number of nodes that must agree before an action counts. The most common quorum is a **majority**: more than half the nodes.

Why care: quorums keep replicated databases and leader elections correct when some nodes are down or out of date.

**The example.** Five nodes each keep a copy of `x`. A write of `x = 7` reaches A, B and C, then the network fails.

```text
A: x=7   B: x=7   C: x=7   D: x=6   E: x=6
write quorum = {A, B, C}   3 of 5: accepted
```

Could D and E now agree on `x = 9`? Only 2 of 5, not a majority. To reach 3 they would need A, B or C, which already accepted 7.

**Why it works: majorities overlap.** Two groups of 3 out of 5 need 6 places, but there are only 5 nodes. So any two majorities share at least one node. That shared node carries the earlier decision into the later one. A reader that asks C, D and E sees `x = 7` on C and keeps the newest version, usually by comparing a version number stored with each copy.

**The replica rule, R + W > N.** Keep N copies of each value. Write each update to W of them, and read from R of them. If R + W is bigger than N, every read group overlaps every write group, so a read always reaches at least one copy of the latest write.

| N | W | R | read sees latest write? |
|---|---|---|---|
| 3 | 2 | 2 | yes, 4 > 3 |
| 3 | 1 | 1 | not always, 2 is not > 3 |

Raising W makes writes slower and less available; raising R does the same for reads. Lowering both gives speed but allows stale reads.

**Why odd cluster sizes.** A majority of 3 is 2, so 3 nodes survive 1 failure. A majority of 4 is 3, so 4 nodes also survive only 1 failure, at higher cost. An even cluster can also split into two equal halves where neither side has a majority. Five nodes survive 2 failures.

> A quorum is the number of nodes that must agree. With a majority quorum, any two majorities share a node, so two conflicting decisions can't both win. For replicas, R + W > N means every read overlaps the latest write.
