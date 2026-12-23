**ping** asks "can I reach that machine, and how long does the round trip take?". **traceroute** asks "which routers does my traffic pass through to get there?".

Why care: "how do you debug a connection that does not work?" and "how does traceroute work?" are classic networking questions.

**ping.** Your computer sends an **echo request** and the target sends back an **echo reply**. Both are ICMP messages (Internet Control Message Protocol): small control messages the network uses to report problems and test reachability. ping prints the round-trip time of each reply.

```
$ ping example.com
reply from 203.0.113.10: time=21 ms   (illustrative)
```

**The trick behind traceroute: TTL.** Every packet carries a **TTL** (time to live), a small counter. Each router that forwards the packet subtracts one. A router that brings it to zero drops the packet and sends back a "time exceeded" message that names the router. The TTL exists so a packet stuck in a routing loop dies instead of circling forever.

traceroute sends probes with a rising TTL:

- TTL 1: the **first** router drops it and reports back.
- TTL 2: the **second** router reports back.
- TTL 3: the third, and so on.
- When a probe finally reaches the destination, the destination itself answers, and traceroute stops.

The routers reveal themselves in path order, each with its round-trip time. A line of `* * *` means a router did not answer (many are set not to). A sudden jump in time shows where delay is added.

**A debugging ladder.** Go outward one step at a time:

1. ping your **gateway**, the router of your own network. Is the local network fine?
2. ping a public IP address. Is the internet reachable?
3. Look up the name. Is DNS working?
4. traceroute to the host. Where does the path stop?
5. Connect to the actual port, for example with `curl`. Is the service listening?

One caution: a failed ping does not prove a host is down, because some firewalls drop ICMP.

> ping times an echo request and reply to test reachability and round-trip time. traceroute sends probes with TTL 1, 2, 3…; each router that drops a probe at zero reports back, revealing the path hop by hop.
