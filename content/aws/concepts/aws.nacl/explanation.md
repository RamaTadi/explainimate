A **network ACL** (NACL, network access control list) is a firewall at the edge of a subnet. Every packet entering or leaving the subnet is checked against its rules.

**Why care:** "security group vs NACL?" is a standard interview question. The tricky part is that a NACL forgets connections, so replies can be blocked.

**The smallest example.** A NACL with numbered rules for each direction:

```text
inbound   100  port 443          from 0.0.0.0/0   allow
          *    all               all              deny
outbound  100  port 443          to   0.0.0.0/0   allow
          *    all               all              deny
```

A user connects from their port `50000` to the server's port `443`. Inbound rule 100 matches, so it gets in. The reply goes from port `443` back to the user's port `50000`. Outbound rule 100 is about port 443, not 50000, so it doesn't match. The reply falls to `*` and is **dropped**.

**Why it happens.**

- **Stateless.** A NACL remembers nothing. Each packet, including a reply, is judged alone against the rules for its direction.
- **Numbered, first match wins.** Rules are checked from the lowest number up. The first rule that matches decides; the rest are ignored. The final `*` rule denies anything left.
- **Allow and deny.** Unlike a security group, a NACL can say "deny".

**The fix.** The user's port is an **ephemeral port**: a temporary port their computer picks for its side of the connection, from a high range. Add an outbound rule allowing ports `1024-65535`, and replies get out.

**Security group vs NACL**

```text
                 security group        NACL
attached to      each resource         a subnet
rules            allow only            allow and deny
order            all checked           lowest number first
replies          allowed automatically need their own rule
```

**Rule of thumb:** use security groups as the main firewall. Use a NACL as a coarse backstop, for example a low-numbered rule that denies a bad address range for the whole subnet.

> A NACL is a stateless subnet firewall with numbered allow and deny rules, checked lowest first. Replies are checked again, so return traffic, usually ephemeral ports, needs its own rule; security groups are stateful and allow-only.
