**Autoscaling** means the number of servers changes automatically with demand: more servers when traffic is high, fewer when it is low.

Why care: traffic is uneven. Sized for the peak, you pay for idle machines all night. Sized for the average, the site falls over during a spike.

An **autoscaler** watches a **metric**, a number measured continuously, and follows rules. A typical rule set (illustrative numbers):

```text
average CPU > 70% for 3 minutes   -> add servers     (scale out)
average CPU < 30% for 10 minutes  -> remove servers  (scale in)
never fewer than 2, never more than 6
```

**CPU** here means how busy the servers' processors are. Walk through it with servers that each handle about 100 requests per second:

1. Two servers serve 110 requests per second. CPU is 55%. Nothing happens.
2. Traffic jumps to 330. Capacity is only 200, so CPU hits 100% and requests time out.
3. The autoscaler adds three servers. After they boot, the load balancer sends them traffic. Capacity is 500 and CPU settles at 66%.
4. At night traffic drops to 50. CPU stays under 30%, so it removes servers down to the minimum of two.

**Choosing the metric** is the real design decision. Pick one that rises before users feel pain:

- Web servers: CPU, or requests per second per server.
- Background workers: the number of messages waiting in their queue. A worker can sit at low CPU, waiting on a slow database, while its backlog grows.

**The catches:**

- **Boot time.** A new server takes minutes to start. Set thresholds so you scale early, and keep some spare capacity, called **headroom**.
- **Flapping.** Without a **cooldown**, a wait after each change, the fleet can grow and shrink every minute. The "for 3 minutes" part of each rule helps too.
- **Limits.** A minimum keeps you safe; a maximum stops a bug or an attack from running up a huge bill.
- **State.** Servers can only be added and removed freely if they are stateless: a removed server must not take user sessions with it.

> Autoscaling adds servers when a metric such as CPU or queue length crosses a threshold and removes them when it falls, within min and max limits. It needs stateless servers, a metric that rises before users suffer, and headroom for boot time.
