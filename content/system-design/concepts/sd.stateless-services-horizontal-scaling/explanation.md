Scaling out means running several copies of your web server behind a **load balancer**, which sends each request to whichever server it picks. That only works if **any server can answer any request**.

**State** is data a server must remember between requests: who is logged in, what is in a shopping cart. Where it lives decides whether scaling out works.

**Stateful: the server remembers in its own memory.**

```python
carts = {}                      # lives inside THIS server only
def add_to_cart(user_id, item):
    carts.setdefault(user_id, []).append(item)
```

Ana logs in on server A, and A stores her session. Her next request lands on server B, which has never heard of her, so she looks logged out and her cart is empty. If A crashes or restarts, everything it remembered is gone. You can't freely add or remove servers either.

**Stateless: the server remembers nothing between requests.** Each request carries an identifier, usually a **session id** in a cookie (a small value the browser sends back on every request). The server looks the state up in a **shared store** that all servers can reach, often a fast in-memory store or the database.

```python
def add_to_cart(user_id, item):
    store.append(f"cart:{user_id}", item)   # shared by every server
```

Now any server can answer Ana. Servers can crash, be replaced, or be added during a traffic spike, and nobody notices. That is why web servers are designed **stateless** before you scale them out. The shared store must itself have a standby copy, so it doesn't become a single point of failure.

**Sticky sessions: the workaround.** Instead of moving the state, make the load balancer send each user back to the **same** server every time, often using a cookie. It works without code changes, but:
- load gets **uneven**, because busy users stay pinned to one server;
- new servers only help new users;
- when that server dies, its users still **lose their sessions**.

Use sticky sessions as a stop-gap, not a design.

> Web servers should be stateless: they keep no user data between requests, and sessions live in a shared store, so any server can answer any request and servers can be added or lost freely. Sticky sessions pin users to one server instead, causing uneven load and lost sessions.
