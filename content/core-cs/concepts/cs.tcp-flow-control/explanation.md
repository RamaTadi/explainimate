**Flow control** stops a fast sender from drowning a slow receiver. The receiver keeps telling the sender how much room it has left, and the sender never sends more than that.

Why care: "What is a sliding window?" and "Flow control vs congestion control?" are classic TCP questions.

**The problem.** Arriving data waits in the receiver's **buffer**, a fixed area of memory, until the application reads it. If the sender sends faster than the application reads, the buffer fills up and anything more is thrown away.

**The advertised window.** Every ACK the receiver sends also carries its **window**: how much free space its buffer has right now. The sender may have at most that much data **sent but not yet acknowledged**.

Picture the sender's data in a row, ordered by sequence number (we count whole segments to keep it simple; with a buffer of 4):

```
[1 2 3 4] 5 6 7 8 ...    window 4: may send 1-4
 1 2 3 4 [5 6] 7 8 ...   ACK 5, window 2: the app read only 1 and 2
```

Four zones appear: already acknowledged, sent and waiting for an ACK, **allowed to send now**, and must wait. As ACKs arrive, the left edge of the window moves right, and the new window size sets the right edge. The window **slides** along the data.

**A slow app shrinks the window.** If the application stops reading, the buffer fills and the receiver advertises **window 0**. The sender must stop completely. It sends a tiny probe now and then to ask whether space has opened. When the app reads data, the receiver sends a window update and sending resumes.

**Flow control vs congestion control.** Both slow the sender down, for different reasons:

- **Flow control** protects the **receiver**. The receiver says how much it can take.
- **Congestion control** protects the **network** in between. The sender estimates how much the network can carry from losses and delays.

The sender always sends at most the smaller of the two limits.

> Flow control protects the receiver: each ACK advertises the free buffer space, and the sender keeps no more than that unacknowledged, so its window slides forward as ACKs arrive. A zero window stalls the sender until the app reads. Congestion control protects the network.
