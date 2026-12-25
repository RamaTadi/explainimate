Almost every app you use is split in two. A **client** is the program that asks: your browser or a phone app. A **server** is a program on another computer that waits for requests and answers them. This split is the **client-server model**, and every system-design question starts from it.

**The client always speaks first.** It sends a **request** ("give me the home page"). The server does the work and sends back one **response** ("here it is", or "not found"). Then the exchange is over. In this basic model the server never calls a client on its own.

**What happens when you open a website:**

```text
1  you type shop.example and press Enter
2  the browser looks up the server's address (DNS)
3  the browser sends a request:   GET /home
4  the server runs its code and reads its database
5  the server sends a response:   200 OK + the page
6  the browser draws the page, then requests images and styles
```

Step 2 uses **DNS**, the domain name system: the internet's phone book that turns a name like `shop.example` into a numeric **IP address**, the server's location on the network. Step 3 uses **HTTP**, the text format browsers and servers use for requests and responses. Step 6 repeats the same pattern: each image is one more request and one more response.

**One server, many clients.** Thousands of browsers can send requests to the same server. The clients never talk to each other; each one talks only to the server. That is why the server is where the shared data lives (the shop's products, everyone's orders) and where the rules are enforced. A client can be changed or replaced freely, as long as it sends requests the server understands.

**Why it matters for design.** Because every client depends on the server, the big system-design questions are about the server side: how it answers quickly, how it handles more clients (scaling), and what happens when it fails.

> In the client-server model a client sends a request and a server, which waits for requests, sends back a response. The client always starts; one server serves many clients. Opening a site is DNS lookup, an HTTP request, server work, a response, then rendering.
