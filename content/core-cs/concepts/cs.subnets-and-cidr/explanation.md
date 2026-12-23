An IP address has two parts: the **network part** (which subnet, the street) and the **host part** (which device, the house). A **subnet mask** says where the split is. **CIDR** notation writes the split as a slash and a number: `192.168.1.130/24`.

Why care: "What is a subnet mask? What does /24 mean, and how many hosts?" is asked in nearly every networking round, and it decides whether your packet goes straight to its target or to the router.

**The mask is 32 bits.** It has 1s over the network bits and 0s over the host bits. `/24` means 24 ones, then 8 zeros:

```
IP     11000000.10101000.00000001.10000010   192.168.1.130
mask   11111111.11111111.11111111.00000000   255.255.255.0
AND    11000000.10101000.00000001.00000000   192.168.1.0  (network)
```

**AND** compares bit by bit: the result is 1 only if both bits are 1. So ANDing with the mask keeps the network bits and zeroes the host bits, giving the **network address**.

**Counting hosts.** With h host bits there are 2^h addresses. Two are reserved: all host bits 0 names the network itself, and all 1s is the **broadcast** address (sent to every device on the subnet). So a subnet holds **2^h − 2** devices.

- `/24`: 8 host bits, 256 addresses, **254 hosts**.
- `/26`: 6 host bits, 64 addresses, 62 hosts. Mask `255.255.255.192`.

So `192.168.1.130/26` lives in network `192.168.1.128`, with hosts `.129` to `.190` and broadcast `.191`.

**Why it matters.** Before sending, a device ANDs the destination with its own mask. Same network address: same subnet, so it delivers **directly**. Different: it sends the packet to its **default gateway**, the router. From `192.168.1.130/26`, the address `.150` is local, but `.77` (network `.64`) goes via the router.

CIDR (Classless Inter-Domain Routing) means any prefix length is allowed, so networks can be sized to fit.

> A subnet mask has 1s over the network bits and 0s over the host bits; /24 means 24 network bits. IP AND mask gives the network address. With h host bits a subnet has 2^h − 2 usable hosts: 254 for a /24. Same network address means deliver directly, otherwise go via the router.
