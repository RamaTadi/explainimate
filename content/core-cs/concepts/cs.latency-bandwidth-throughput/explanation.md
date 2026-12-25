Network speed is really three different numbers: **latency**, **bandwidth** and **throughput**. Mixing them up leads to the wrong fix.

Why care: "Latency vs bandwidth vs throughput?" and "What is RTT?" are common fresher questions, and the difference decides whether buying a faster line will help at all.

Picture the network as a water pipe.

- **Latency** is the pipe's **length**: how long one bit takes to get from one end to the other, for example 40 ms (milliseconds).
- **RTT** (round-trip time) is there and back: send a request, get the reply. With 40 ms each way, the RTT is 80 ms. A `ping` command measures it.
- **Bandwidth** is the pipe's **width**: the most data it can carry per second, for example 100 Mbps (megabits per second).
- **Throughput** is the water **actually flowing**: the rate you really get, for example 60 Mbps. It is usually below bandwidth because other users share the link, lost packets are sent again, the sender waits for replies, or the server is slow.

The numbers are illustrative, but the arithmetic shows the key point:

| send | at 100 Mbps | at 1 Gbps |
|---|---|---|
| 1 KB message | 40.08 ms | 40.008 ms |
| 1 GB file | 80 s | 8 s |

A small message is almost all latency, so ten times the bandwidth barely changes it. A huge file is almost all bandwidth, so the faster line helps a lot.

**Rule of thumb.** A web page that makes many small requests, one after another, pays one round trip each time: it is **latency-bound**. Fix it with fewer round trips (batching, caching) or by putting servers closer to users. A big download or backup is **bandwidth-bound**: fix it with a wider pipe.

Latency has a floor: a signal cannot beat the speed of light in the cable, so a server on another continent always adds delay.

> Latency is how long a bit takes to arrive (RTT is there and back), bandwidth is the most data per second a link can carry, and throughput is what you actually get. Small requests are latency-bound, big transfers bandwidth-bound.
