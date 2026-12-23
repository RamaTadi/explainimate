Before TCP sends any data, the two sides exchange three short messages, the **three-way handshake**. Closing the connection takes its own exchange.

Why care: "Explain the three-way handshake. Why three, not two?" is one of the most asked networking questions.

**Sequence numbers first.** TCP numbers every byte it sends. Each side picks its own **starting number**, so it can later tell which bytes arrived. Opening a connection means both sides learn and confirm each other's starting number.

**The handshake** (numbers illustrative):

```
client → server   SYN       seq=100            "my bytes start at 100"
server → client   SYN-ACK   seq=300, ack=101   "got 100; mine start at 300"
client → server   ACK       ack=301            "got 300"
```

SYN means *synchronize*, ACK means *acknowledge*. `ack=101` means "I have everything up to 100; next I expect 101".

**Why three, not two?** There are two starting numbers, and each must be **sent and confirmed**. That is four messages, but the server's confirmation and its own SYN travel together as SYN-ACK, leaving three. With only two, the server would never learn whether its number arrived. Worse, a delayed SYN from an old attempt could make the server open a connection nobody wants. The third message lets the client say "yes, that one is mine".

**Closing: one direction at a time.** Each side may still have data to send, so each closes its own direction:

1. The client is done and sends **FIN** (finish). The server ACKs it.
2. When the server is done too, it sends its own FIN. The client ACKs it.

**TIME_WAIT.** The side that closed first does not forget the connection immediately. It waits a while, about twice the longest time a packet can survive in the network. If its final ACK was lost, the server will resend its FIN, and someone is still there to answer. Any stray, delayed packets also die out before the same address and port pair is reused.

> TCP opens with SYN, SYN-ACK, ACK so both sides send and confirm their starting sequence numbers; two messages would leave the server's number unconfirmed. Each direction closes with FIN and ACK, and the closer waits in TIME_WAIT.
