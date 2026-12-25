A network must decide how to share its links between many conversations. There are two ways: **reserve** a path for each conversation, or let everyone's data **share** every link in small pieces.

Why care: "circuit vs packet switching?" is a common fresher question, and it explains why internet delay varies.

**Circuit switching.** Before any data moves, the network sets up one fixed path between the two ends and **reserves** capacity on every link of it, for the whole session. The classic telephone network worked this way: dialling set up the circuit.

- Good: once connected, data flows at a **steady, guaranteed rate**, in order, with no waiting.
- Bad: setup takes time, and the reserved capacity sits **idle during silence**, unusable by anyone else. When links are full, new calls are refused ("all lines busy"). If one link fails, the call drops.

**Packet switching.** The data is cut into **packets**. Each packet carries the destination address and a sequence number. Nothing is reserved:

- Every link is shared by everyone's packets.
- Each **router** (a device that forwards packets between networks) picks the next hop for each packet on its own, so packets of one message may take **different paths** and arrive out of order.
- The receiver puts them back in order using the sequence numbers. TCP does this.

Good: links are used efficiently, because computer traffic comes in bursts and silence costs nothing. Packets can route around a broken link.
Bad: when many packets want the same link, they **wait in a queue**, so delay varies, and a full queue drops packets.

| | circuit | packet |
|---|---|---|
| setup | path reserved first | none |
| link use | one conversation | shared by all |
| rate and delay | steady, guaranteed | varies with traffic |
| idle time | wasted | free for others |
| a link fails | session drops | packets reroute |

The internet is **packet switched**: efficient and resilient, with reliability rebuilt end to end by protocols like TCP.

> Circuit switching reserves a dedicated path for the whole session: guaranteed steady rate, but idle capacity is wasted. Packet switching splits data into addressed packets that share links, may take different paths and are reordered on arrival: efficient and resilient, but delay varies. The internet uses packet switching.
