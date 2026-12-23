**Congestion control** is how a TCP sender decides how fast to send into a network it cannot see. It speeds up while things go well and backs off hard when data is lost.

Why care: "How does slow start work?" and "Explain AIMD and the sawtooth" are standard follow-ups once flow control is covered.

**The problem.** Many connections share the same links and routers. When they send more than a link can carry, the routers' queues fill up and packets are dropped. That is **congestion**. Nobody tells the sender the capacity, so it has to probe.

**The congestion window.** The sender keeps a number called the **congestion window**: the most unacknowledged data it allows itself in flight. Arriving ACKs mean "there is room, go faster". A loss means "too much, slow down".

**Slow start.** The window starts small, about one segment, and grows by one for every ACK. That **doubles** it every round trip: 1, 2, 4, 8, 16. "Slow" only describes where it starts.

**Congestion avoidance.** When the window reaches a **threshold**, it grows more carefully: one segment per round trip.

**Loss: halve it.** When repeated ACKs reveal a lost segment, the sender cuts the window in half, sets the threshold there, and goes back to adding one per round trip. This rule is **AIMD**: additive increase, multiplicative decrease. Over time the window draws a **sawtooth**, climbing slowly and dropping sharply, always probing just below what the network can carry (illustrative):

```
1 2 4 8 16 17 18 19 20 | 10 11 12 ... 16 | 8 9 10 ...
```

**Timeout: start over.** If the retransmission timer runs out, nothing seems to be getting through, which is a worse sign. The window drops back to one, and slow start runs again up to the new, halved threshold.

**Why this shape?** Gentle increases and sharp cuts keep a shared network stable, and connections competing for one link drift toward a fair share.

The sender sends at most the **smaller** of its congestion window and the receiver's advertised window: congestion control protects the network, flow control protects the receiver.

> The sender keeps a congestion window. Slow start doubles it each round trip up to a threshold, then it grows by one per round trip; a loss halves it (AIMD, the sawtooth), and a timeout resets it to one.
