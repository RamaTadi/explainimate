A **network** is two or more devices connected so they can exchange data: laptops, phones, printers and servers, joined by cables or radio links and following shared rules (protocols).

Why care: "LAN vs WAN?" and "name the network topologies" are standard fresher questions, and the topology answer is really about one thing: **what breaks when a link fails**.

**By size.**

- **LAN** (local area network): one home, office or building. Fast, and owned by you. Your Wi-Fi is a LAN.
- **MAN** (metropolitan area network): a city or large campus, joining several LANs.
- **WAN** (wide area network): across cities and countries, usually over lines rented from telecom companies. The **internet** is the biggest WAN: a network of networks.

**By shape.** The **topology** is the pattern of links between devices. Cut one link in each:

| topology | how it is wired | one link cut |
|---|---|---|
| **bus** | everyone taps one shared cable | cable cut: the network splits in two |
| **star** | each device has its own cable to a centre | only that one device is lost |
| **ring** | each device links to two neighbours in a loop | a one-way ring stops: data cannot get round |
| **mesh** | many devices link to many others | traffic takes another path |

Each shape trades **cost** against **resilience** (staying up when something breaks):

- **Bus** is cheapest: one cable. But everyone shares it, and one break splits it.
- **Star** isolates faults, but the centre is a single point of failure: if it dies, everyone is cut off.
- **Full mesh** survives almost anything but needs a link between every pair: 10 links for 5 devices, 45 for 10.

**In real life.** Home and office LANs are stars, with a switch or Wi-Fi router in the middle. The internet's core is a **partial mesh**: routers with several links each, so traffic reroutes around failures. Big networks mix shapes, for example stars joined into a tree.

> A network is devices linked to share data. A LAN covers a building, a MAN a city, a WAN countries; the internet is the biggest WAN. Topologies: bus, star, ring, mesh. They trade cost for resilience: one cut splits a bus, isolates one star device, breaks a simple ring, and is routed around in a mesh.
