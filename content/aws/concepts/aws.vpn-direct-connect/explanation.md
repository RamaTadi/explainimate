Many companies keep some systems in their own **data centre** (servers they own, also called on-premises) and some in AWS. The two must talk privately, as if they were one network. There are two ways to connect them.

**Site-to-Site VPN: a tunnel over the internet.** A **VPN** (virtual private network) wraps every packet in encryption and sends it across the ordinary public internet. One end is your office router, which AWS calls the **customer gateway**. The other end is an AWS-side gateway attached to your VPC. AWS gives you two tunnels so that one can fail.

- Ready in minutes and cheap, because the internet connection already exists.
- Encrypted, so nobody on the internet can read the traffic.
- Speed and delay vary, because you share the internet with everyone else.

**Direct Connect: your own private line.** A **Direct Connect** link is a physical cable from your network into AWS, usually through a shared building called a Direct Connect location where your provider's equipment meets AWS's.

- Steady, predictable delay and high bandwidth, because nobody else uses the line.
- Cheaper per gigabyte for large, constant transfers.
- Takes weeks to order and install, and has a fixed monthly cost.
- **Not encrypted by default.** It is private, but private is not the same as encrypted. If the rules require encryption, run a VPN over it or enable link encryption.

**Plan for failure.** A single Direct Connect line is a single point of failure: one cut cable and you are offline. A common design uses Direct Connect as the main path and a Site-to-Site VPN as a cheap backup that takes over when the line fails. Critical systems use two Direct Connect lines in different locations.

**Choosing.** Start with a VPN when you need a link quickly, traffic is modest or the link is temporary. Choose Direct Connect when you move large amounts of data every day or need consistent delay, for example for a database replicating to AWS.

> A Site-to-Site VPN is an encrypted tunnel over the internet: fast to set up and cheap, but performance varies. Direct Connect is a dedicated private line: consistent and high-bandwidth, but slow to set up and not encrypted by default. Use a VPN as its backup.
