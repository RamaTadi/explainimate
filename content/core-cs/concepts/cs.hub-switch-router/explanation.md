Hubs, switches and routers all connect devices. They differ in **how much each understands** about where data should go.

Why care: "hub vs switch vs router?" and "what is a default gateway?" are classic fresher questions, and they map neatly onto the network layers.

**Hub: repeats to everyone** (physical layer, layer 1). A hub understands no addresses. Whatever arrives on one port, it copies out of **every other port**. Every device receives every frame and ignores those not for it; two senders at once collide. Hubs are obsolete.

**Switch: sends to one port** (link layer, layer 2). A switch reads **MAC addresses**, the hardware addresses on each frame, and keeps a **MAC address table**: which address lives behind which port.

- It **learns** from the source address of every frame it sees: "frame from A came in on port 1, so A is on port 1."
- Destination known: it sends the frame **only out of that port**.
- Destination unknown: it **floods** the frame out of every port, once. The reply teaches it where that device is.

So frames go only where needed, and several pairs can talk at once. A switch works **within one network**.

**Router: joins networks** (internet layer, layer 3). A router reads the destination **IP address** and forwards the packet out of the interface that leads toward that network, using its **routing table**. It connects your home network to your internet provider.

**Default gateway.** Your laptop checks each destination IP. If it is in its own subnet, the laptop delivers it directly through the switch. If not, it sends it to its **default gateway**: the router that leads out of the local network.

| device | layer | reads | sends a frame or packet to |
|---|---|---|---|
| hub | 1 | nothing | every port |
| switch | 2 | MAC addresses | the one right port |
| router | 3 | IP addresses | another network |

Your home "Wi-Fi router" is really several boxes in one: a switch, a Wi-Fi access point and a router.

> A hub repeats every frame to all ports. A switch learns which MAC is on which port and forwards frames only to the right port within a network. A router forwards packets between networks by destination IP. The default gateway is the router a device uses for any address outside its subnet.
