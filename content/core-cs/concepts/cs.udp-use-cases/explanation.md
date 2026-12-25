UDP is the right choice when **late data is worthless**, or when the whole exchange is one tiny message. Video calls, online games and DNS all fit that description.

Why care: "Why do video calls and DNS use UDP?" is the follow-up to every "TCP vs UDP" question, and the answer shows you understand the trade, not just the list.

**The cost of TCP's promise.** TCP delivers every byte in order. When one packet is lost, everything behind it waits until the lost one is resent. That costs at least one extra round trip.

**Video and voice calls.** Each frame is only useful at the moment it should be shown. Say frame 3 is lost:

```
UDP:  1  2  (glitch)  4  5  6        on time
TCP:  1  2  frozen......  3  4  5  6  all late
```

Over UDP the viewer sees a brief glitch and the call carries on. Over TCP the picture **freezes** until frame 3 is resent, then everything after it arrives late. A resent frame from the past is useless.

**Online games.** A game sends the player's position many times a second. If one update is lost, the next one replaces it. Resending an old position would be wasted work.

**DNS lookups.** A DNS query is one small question and one small answer. With UDP that is a single round trip. TCP would first spend a round trip on the handshake. If no answer comes back, the client simply **asks again**.

**What you give up.** UDP offers no guaranteed delivery, no ordering and no built-in slowing down when the network is busy. The application adds only what it needs: sequence numbers to spot gaps, timeouts and retries, hiding of small glitches, and its own rate control. Some newer protocols even build full reliability on top of UDP, so they can design it their own way.

> Use UDP when timeliness beats completeness: live calls and games skip lost data instead of freezing for a resend, and DNS fits one question and answer, retried on timeout. The app adds only the reliability it needs.
