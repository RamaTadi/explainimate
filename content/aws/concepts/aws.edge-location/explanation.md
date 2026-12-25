An **edge location** is a small AWS site in a city close to users. There are many more of them than Regions, and they exist to make responses faster, not to run your servers.

Why care: "Region vs AZ vs edge location?" is one of the most common first-round AWS questions, and the answer is a picture with three levels.

**The three levels.**

| Level | How many | What it is | What runs there |
|---|---|---|---|
| Region | a few dozen | a geographic area | all your resources |
| Availability Zone | several per Region | one or more data centres | your servers and databases |
| Edge location | hundreds | a small site in a city | caches, DNS, front doors |

**The example.** Your app runs in the N. Virginia Region. A user in Sydney opens your site. Without edge locations, every request crosses the public internet to Virginia and back, hopping through many networks owned by other companies.

With **CloudFront**, AWS's content delivery network (a set of caches near users), the Sydney user's request goes to an edge location in Sydney. If the edge already holds a copy of the image or page (a cache hit), it answers from nearby. If not, the edge fetches it from your Region and keeps a copy for the next user.

**The global network.** Even on a miss, the request does not wander the public internet. It enters AWS at the nearest edge and then travels on AWS's own **global network**: private fibre links joining every edge location and Region. That path is shorter, faster and more predictable than hopping between other networks.

**What runs at the edge.** CloudFront caches; **Route 53**, AWS's DNS service (the internet's phone book that turns names into addresses), answers lookups from edge locations; some services use edges as front doors that pull traffic onto the AWS network early. You cannot launch an EC2 server in an edge location; servers live in AZs.

**Rule of thumb.** Regions and AZs are where your app *lives*. Edge locations are where your users *enter*.

> AWS has Regions (geographic areas), Availability Zones inside them (isolated data centres that run my resources), and hundreds of edge locations near users that cache content and answer DNS. Traffic enters at the nearest edge and rides AWS's private global network to the Region.
