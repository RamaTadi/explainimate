AWS offers three kinds of load balancer. The difference is **how much of the traffic each one reads** before forwarding it.

**Application Load Balancer (ALB): reads the request.** It works at layer 7, the application layer, so it understands HTTP, the language of web requests. It can look at the path, the host name and the headers, and route on them:

```text
GET shop.example/api/orders  ->  API servers
GET shop.example/img/cat.png ->  image servers
```

Those routing choices are **rules** you attach to the ALB. Because it reads the request, it can also redirect HTTP to HTTPS or check a login before your code runs.

**Network Load Balancer (NLB): reads only addresses.** It works at layer 4, the transport layer. It sees IP addresses and port numbers, never what is inside the connection. It picks a server and forwards the whole TCP or UDP connection (the two basic ways programs exchange data over a network) unchanged. Because it inspects nothing, it adds very little delay and handles millions of connections. It can also have a **fixed IP address**, which partners can put on their firewall allow-lists, and your servers see the client's real IP.

**Gateway Load Balancer (GLB): for security appliances.** It sends all network traffic through a fleet of virtual firewalls or intrusion-detection boxes, then on to its destination, and spreads the work across that fleet. You meet it in network security designs, not when serving a web app.

**How to choose.**
- A web app or HTTP API that needs routing by path or host: **ALB**.
- Non-HTTP traffic (games, IoT devices, databases), extreme throughput, lowest latency or a static IP: **NLB**.
- Inspecting traffic with third-party appliances: **GLB**.

The trade-off is intelligence against speed: reading the request lets the ALB make smarter decisions, but every request costs a little more work.

> An ALB works at layer 7: it reads HTTP requests and routes by path, host or header. An NLB works at layer 4: it forwards raw TCP or UDP connections by IP and port, fast and with a static IP. A GLB chains traffic through security appliances.
