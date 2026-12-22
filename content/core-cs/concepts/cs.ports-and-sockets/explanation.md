An IP address gets a packet to the right **machine**. A **port** gets it to the right **program** on that machine.

Why care: "What is a port? What is a socket? Name some well-known ports" are fresher staples, and ports show up in every firewall rule, Docker file and server config.

One server often runs several programs: a web server, a remote-login server, a database. A packet arrives for `203.0.113.10`. Which program should get it?

**Ports.** A port is a number from 0 to 65535, written after the address: `203.0.113.10:443`. Each server program **listens** on its own port, and every packet's header (TCP or UDP) carries the destination port. The operating system hands the packet to whichever program owns that port.

| port | program |
|---|---|
| 80 | HTTP (web) |
| 443 | HTTPS (secure web) |
| 22 | SSH (secure remote login) |
| 53 | DNS (name lookup) |
| 5432 | PostgreSQL (database) |

**The client has a port too.** When your browser connects, the operating system picks a temporary port for its end, such as `51514`, so replies can find their way back.

**Sockets.** A **socket** is one end of a conversation: an IP address plus a port, like `192.168.1.20:51514`. In code, it is the object a program uses to send and receive:

```python
import socket
s = socket.create_connection(("example.com", 443))
print(s.getsockname())  # ('192.168.1.20', 51514)  your end, port picked by the OS
print(s.getpeername())  # ('203.0.113.10', 443)    the server's end
```

(The addresses printed are illustrative.)

**A connection is both ends.** Open two browser tabs to the same site and both connect to server port 443. The server can still tell them apart, because a connection is identified by **both** sockets: client IP, client port, server IP, server port. Tab 1 is port 51514, tab 2 is 51515. That is how one server port serves thousands of clients at once.

> An IP address finds the machine; a port picks the program on it. A socket is IP plus port, one end of a connection, and a connection is identified by both ends, so many clients can share one server port.
