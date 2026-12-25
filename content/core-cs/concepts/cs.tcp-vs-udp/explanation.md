**TCP** and **UDP** are the two main ways to send data between programs (between ports). TCP is a careful courier that guarantees delivery. UDP drops letters in the post and hopes.

Why care: "TCP vs UDP? When would you use UDP?" is one of the most asked networking questions, at every level.

**TCP** (Transmission Control Protocol):
- **Connects first.** A short exchange of messages, the handshake, sets up a connection before any data moves.
- **Acknowledges and resends.** The receiver confirms what arrived; anything lost is sent again.
- **Keeps order.** Data reaches the program exactly in the order it was sent.
- **Slows down** when the receiver or the network is overloaded.

**UDP** (User Datagram Protocol):
- **No setup.** Each message, called a datagram, is sent on its own.
- **No acknowledgements, no resending, no ordering.** Lost is lost.
- **Light and quick**, with less overhead and less waiting.

Send five packets over a link that loses packet 3:

- With **UDP**, the program gets 1, 2, 4, 5 right away. It must cope with the gap.
- With **TCP**, the receiver holds 4 and 5 back, the sender resends 3, and the program gets 1, 2, 3, 4, 5 in order, **but later**. One loss stalls everything behind it.

In Python the choice is one word:

```python
import socket
tcp = socket.socket(socket.AF_INET, socket.SOCK_STREAM)  # TCP: a reliable stream
udp = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)   # UDP: separate datagrams
```

**When to choose which.** Use TCP when every byte must arrive, in order: web pages, APIs, email, file downloads, databases. Use UDP when late data is useless or the exchange is one tiny message: video and voice calls (a frozen frame is worse than a skipped one), online games, and DNS lookups (one small question, simply asked again if no answer comes).

> TCP is connection-oriented and reliable: it acknowledges, resends and orders data, at the cost of setup time and stalls on loss. UDP is connectionless and best-effort: faster and lighter, but gaps are the app's problem. Use UDP for real-time media, games and DNS.
