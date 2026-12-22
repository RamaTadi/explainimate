An **IP address** (Internet Protocol address) is the number that names a device on a network, so packets can find it. It works like a postal address.

Why care: "What is an IP address? Public vs private? MAC vs IP? IPv4 vs IPv6?" come up in nearly every networking round.

**What it looks like.** An IPv4 address is four numbers from 0 to 255, separated by dots: `192.168.1.20`. Each number is 8 bits (eight 0s and 1s), so the whole address is **32 bits**.

**Two parts.** The first part names the **network** (like a street); the rest names the **host**, one device on that network (like a house number). In `192.168.1.20`, the network might be `192.168.1` and the host `20`, so your phone could be `192.168.1.21`. Routers forward packets by looking at the network part. How many bits belong to each part is set by a subnet mask, covered later.

**Public vs private.** Some ranges are reserved for **private** use inside homes and offices: `10.x.x.x`, `172.16.x.x` to `172.31.x.x`, and `192.168.x.x`. They are reused in every home and never travel on the public internet, so your laptop and your friend's can both be `192.168.1.20`. A **public** address is unique worldwide. Your home router usually holds one public address and shares it for all the private devices behind it.

**MAC vs IP.** A MAC address (media access control address) is built into each network card, like `3c:22:fb:8a:01:7e`. It is used only to deliver a frame across **one local hop**, for example from your laptop to your router. The IP address names the **final destination**, end to end. A frame on your Wi-Fi carries both.

**IPv4 vs IPv6.** 32 bits allow about 4.3 billion addresses (2³²), and the world ran out. **IPv6** uses **128 bits**, written as hexadecimal groups such as `2001:db8::20`. That is about 3.4 × 10³⁸ addresses, enough for every device for the foreseeable future.

> An IP address names a device: IPv4 is 32 bits, written as four numbers, split into a network part and a host part. Private ranges are reused inside local networks; public addresses are unique. MAC addresses deliver across one local hop. IPv6 uses 128 bits because IPv4 ran out.
