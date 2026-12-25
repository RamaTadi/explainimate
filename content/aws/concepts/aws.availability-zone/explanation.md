An **Availability Zone** (AZ) is one or more data centres inside a Region, with its own power, cooling and network. Every Region has several AZs, usually three or more.

Why care: "deploy across multiple AZs" is the first answer to almost every AWS reliability question, and you need to know why it works.

**The example.** The Mumbai Region (`ap-south-1`) has AZs named `ap-south-1a`, `ap-south-1b` and `ap-south-1c`. You run your web app on one server in `ap-south-1a`. A power failure hits that AZ. Your server stops, and so does your app.

Now run one server in each of the three AZs, with a **load balancer** in front: a service that receives every user request and passes it to a healthy server. When `ap-south-1a` fails, the load balancer stops sending traffic there. Users are served by the servers in `1b` and `1c` and notice nothing.

**How it works.** AZs are placed kilometres apart, so a fire, flood or power cut usually hits only one of them. They are still close enough to be joined by fast private network links, so copying data between AZs takes only a few milliseconds. That balance is the point: far enough apart to fail separately, close enough to work as one system.

**What AZs do not protect against.** All AZs of a Region sit in the same area. A rare problem that takes down a whole Region takes all its AZs with it. Surviving that needs a second Region, which is slower and more expensive to run.

**Edge locations are different.** AWS also runs many smaller sites called **edge locations** in cities near users. They cache content and answer DNS lookups to make responses faster; you do not run your servers there. The next concept covers them.

**Rule of thumb.** Anything that must stay up runs in at least two AZs. One AZ is fine for test environments.

> An Availability Zone is one or more isolated data centres in a Region, with independent power and network, linked to the other AZs by fast connections. Spreading an app across two or more AZs behind a load balancer keeps it running when one AZ fails.
