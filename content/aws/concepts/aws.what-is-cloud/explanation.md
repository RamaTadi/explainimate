**Cloud computing** means renting computing power, storage and databases over the internet from a provider such as AWS (Amazon Web Services), instead of buying and running your own machines.

Why care: it is the first question of almost every cloud interview, and the IaaS / PaaS / SaaS split is how you explain which service fits a job.

**Owning vs renting.** Without the cloud, a company buys servers up front, puts them in a room it pays to power and cool, and waits weeks for new hardware. With the cloud, the provider owns the buildings and machines. You ask for a server with a click or a line of code, it is ready in minutes, and you pay only while it runs. Stop it and the bill stops.

**Who manages what.** Picture the stack every app needs, from the bottom up: the building and physical hardware, virtual servers (one physical machine split into several isolated "virtual" machines), the operating system, the runtime (the language and libraries your code runs on), your data, and your application.

| Model | Provider manages | You manage | AWS example |
|---|---|---|---|
| On-premises (your own building) | nothing | everything | — |
| **IaaS** (infrastructure as a service) | hardware, virtual servers | operating system, runtime, data, app | EC2 virtual servers |
| **PaaS** (platform as a service) | also the operating system and runtime | your app and its data | Elastic Beanstalk |
| SaaS (software as a service) | the whole application | just use it | web email such as Gmail |

Moving down the table, you hand more work to the provider: less to patch and run, but less control. IaaS lets you install anything on the server; PaaS only asks for your code; SaaS is finished software you sign in to.

**Rule of thumb.** Choose the most managed option that still gives you the control you need. A team that just wants to ship a web app picks PaaS; a team that needs a custom operating system setup picks IaaS.

> Cloud computing is renting IT resources over the internet on demand and paying per use, instead of buying hardware. IaaS, PaaS and SaaS differ in how much of the stack the provider runs: IaaS gives you virtual servers, PaaS runs your code, SaaS is finished software.
