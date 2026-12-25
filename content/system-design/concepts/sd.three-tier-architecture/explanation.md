Most web applications are built as **three tiers**: three layers stacked on top of each other, each with one job.

| Tier | Job | Typical parts |
|---|---|---|
| **Presentation** | What the user sees and talks to | Browser or mobile app, a web server |
| **Application** | The business logic: rules and decisions | Application server running your code |
| **Data** | Stores and finds the data | Database |

**A request travels down and back up.** A user opens "My orders":

```text
browser       -> GET /orders  -> web server
web server    -> forwards     -> app server
app server    -> checks login, asks for rows -> database
database      -> 3 rows       -> app server
app server    -> builds the page or JSON -> web server -> browser
```

**Web server vs application server.** A **web server** speaks HTTP (the web's request format). It accepts connections, serves fixed files such as images and style sheets straight from disk, and forwards everything else. An **application server** runs your program: it checks who the user is, applies the rules ("only show this user's orders"), queries the database and builds the answer. A request for `/logo.png` never needs the application tier; a request for `/orders` does.

**Each tier talks only to the tier next to it.** The browser never queries the database directly. That keeps the database's password and its tables off users' devices, and it keeps every rule in one place, the application tier, where it cannot be skipped.

**Why split it this way?**
- **Change one tier without the others.** Redesign the pages without touching the database; change the database without changing the browser.
- **Scale each tier on its own.** When the logic is the bottleneck, run three application servers and keep one database. This works best when application servers keep no user data in memory, so any copy can answer.
- **Protect the data.** Only the application tier can reach the database, so it can sit on a private network.

**The cost** is extra hops: every request crosses two network boundaries, and a slow database slows the whole chain. For a tiny tool all three can run on one machine; the tiers are about responsibilities, not about how many computers you use.

> Three-tier architecture splits an app into presentation, application and data tiers. Each talks only to its neighbour, so tiers change and scale independently: a web server handles HTTP and static files, an application server runs the business logic, the database stores data.
