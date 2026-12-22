**DNS** (Domain Name System) turns names like `example.com` into IP addresses like `203.0.113.10`. It is the internet's phone book.

Why care: "What is DNS? A vs CNAME vs MX? Which port does DNS use?" are standard fresher questions, and DNS is the first step of "what happens when you type a URL".

People remember names; packets need IP addresses. So before your browser can connect to `example.com`, it asks a **DNS resolver**: a server, usually run by your network provider or a public service, that looks names up for you. The resolver answers with **records**, the entries of the phone book:

| name | type | value |
|---|---|---|
| example.com | A | 203.0.113.10 |
| example.com | AAAA | 2001:db8::10 |
| www.example.com | CNAME | example.com |
| example.com | MX | mail.example.com |

- **A** (address): name → IPv4 address. The most common record.
- **AAAA**: name → IPv6 address.
- **CNAME** (canonical name): "this name is an alias for that name". Looking up `www.example.com` gives `example.com`, so the resolver then looks up `example.com`'s A record. Many names can follow one real name.
- **MX** (mail exchanger): which server receives email for the domain. To deliver mail to `bob@example.com`, the sending mail server asks for the MX record, gets `mail.example.com`, then looks up that server's address.

In Python, one call does the lookup:

```python
import socket
print(socket.gethostbyname("example.com"))   # e.g. '203.0.113.10'
```

Names also let a site move: change the A record and users follow it to the new address without noticing.

**Protocol and port.** A lookup is one small question and one small answer, so DNS normally uses **UDP on port 53**: no connection setup, and if no answer comes, just ask again. It switches to TCP port 53 when an answer is too big for one UDP message.

> DNS maps names to records: A gives an IPv4 address, AAAA an IPv6 address, CNAME an alias to another name, MX the mail server. Clients ask a resolver, normally over UDP port 53.
