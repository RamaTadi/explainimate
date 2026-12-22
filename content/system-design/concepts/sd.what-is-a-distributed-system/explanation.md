A **distributed system** is several computers that work together by sending messages over a network, and look like one service to the people using it. A shopping site backed by many web servers, a database and a cache is one.

Why care: almost every system design question is about one. Knowing what goes wrong is what makes the rest of the course make sense.

**Why build one?** One machine has limits. Several machines give you more capacity, keep serving when one of them crashes, and can sit close to users in different places.

**Why it is hard.** On one computer, things mostly either work or stop. Spread across machines, new kinds of trouble appear. Each computer in the system is called a **node**.

- **A node crashes** while the others keep running. This is a **partial failure**: part of the system is down, part is up.
- **A message is lost.** The network drops it and nobody is told.
- **A message is slow.** It arrives, but much later than usual, because a link is busy or a machine is paused.
- **Clocks disagree.** Each machine has its own clock, and they drift apart.

**The core problem: "no reply" tells you nothing.** Node A asks node B to do something and waits. No answer comes. Maybe B crashed. Maybe the request was lost. Maybe B did the work and the reply was lost. Maybe the reply is just slow. From where A sits, all of these look exactly the same.

```text
A → B: "charge the card"     ... silence ...
B crashed?  request lost?  reply lost?  just slow?
```

**So designs are built around that uncertainty.** A **timeout** decides how long to wait before giving up. A **retry** sends the request again, which is only safe if doing it twice has the same effect as once. Keeping **copies** of data on several machines means one crash doesn't lose it. Later lessons cover each of these.

> A distributed system is several machines cooperating over a network to look like one service. It is hard because of partial failure: nodes crash, messages get lost or delayed, and a missing reply can't tell you which one happened.
