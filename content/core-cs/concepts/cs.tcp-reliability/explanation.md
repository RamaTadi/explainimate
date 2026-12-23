The network under TCP loses, delays and reorders packets. TCP still hands the application every byte, in order, using three tools: **sequence numbers**, **acknowledgements** and **retransmission**.

Why care: "How does TCP guarantee delivery?" and "What triggers a retransmit?" are standard networking questions.

**Sequence numbers.** TCP cuts the data into **segments** and labels them with numbers. Real TCP numbers every byte; here we number whole segments to keep it simple. The numbers let the receiver put data in order and notice gaps.

**Acknowledgements (ACKs).** The receiver replies with the number of the **next** segment it expects. "ACK 3" means "I have everything before 3".

**Keep a copy, start a timer.** The sender keeps every segment it sent, with a timer, until an ACK covers it.

Walk through segments 1 to 5 with segment 3 lost:

```
sender sends 1, 2       receiver: ACK 3     sender forgets 1 and 2
sender sends 3, 4, 5    3 is lost
                        receiver has 4, 5   holds them back (gap at 3)
                        receiver: ACK 3, ACK 3   (repeated)
timer for 3 runs out -> sender resends 3
                        receiver has 1-5    app gets 1, 2, 3, 4, 5
                        receiver: ACK 6
```

**What triggers a resend?** Two things:

- **Timeout.** The timer for a segment runs out before any ACK covers it. The timer is set from the measured round-trip time.
- **Fast retransmit.** Several repeated ACKs for the same number, typically three, tell the sender a segment is missing while later ones are arriving. It resends at once instead of waiting for the timer.

**Damaged and duplicate data.** Each segment carries a **checksum**, a small value computed from its contents. A segment that arrives damaged fails the check and is dropped, so it is treated just like a lost one. If a resent segment arrives twice, its sequence number shows it is a duplicate and the copy is discarded.

> TCP numbers its data, the receiver ACKs the next number it expects, and the sender keeps each segment with a timer. A timeout or repeated duplicate ACKs trigger a retransmission; the receiver reorders and delivers in sequence.
