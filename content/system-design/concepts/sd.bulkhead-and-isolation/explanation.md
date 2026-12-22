A **bulkhead** gives each dependency its own limited share of a server's resources, so one slow dependency can use up only its share, not everything. The name comes from ships: watertight walls, called bulkheads, split the hull so one leak floods one compartment, not the whole ship.

Why care: "how do you stop one failing dependency taking down everything?" is a common interview question, and timeouts alone do not fully answer it.

**The problem: a shared pool.** A server has one pool of worker threads, shared by calls to payments, search and a recommender. Each request holds a thread while it waits on its dependency. Now the recommender becomes **slow**, not down: every call takes seconds. Recommender requests keep arriving and holding threads until all of them are taken. A payment request then finds no free thread. The whole server stops because one optional feature is slow.

**The fix: compartments.** Split the resources per dependency, for example 4 threads for payments, 4 for search and 4 for the recommender. When the recommender is slow, it fills only its 4. Extra recommender requests are refused immediately and get a **fallback** (a simpler answer, such as hiding the section), while payments and search keep their own threads.

**Two common forms.**
- **Thread-pool bulkhead**: each dependency's calls run on their own separate pool of threads. The caller can stop waiting at any time. It costs more threads.
- **Semaphore bulkhead**: a **semaphore** is a counter of free slots. A call takes a slot before running and gives it back after. It is very cheap, but the call runs on the caller's own thread, so it still needs a timeout.

```python
recs_slots = threading.BoundedSemaphore(4)

def get_recs(pid):
    if not recs_slots.acquire(blocking=False):
        return fallback()        # full: refuse now
    try:
        return recommender.get(pid, timeout=1)
    finally:
        recs_slots.release()
```

**At every level.** The same idea applies to separate database connection pools, separate servers and queues per service, and separate clusters for the largest customers.

**The trade-off.** Reserved capacity can sit idle: payments cannot borrow free recommender threads. Size each compartment from its expected load, and combine bulkheads with timeouts and circuit breakers.

> A bulkhead gives each dependency a bounded share of threads or connections, using separate pools or a semaphore, so a slow dependency exhausts only its own compartment and refuses extra work quickly, while everything else keeps running.
