A **monolith** is an application built, shipped and run as **one unit**. Every part of it lives in one codebase, runs as one program and usually shares one database.

Picture an online shop. Its code is split into **modules**, folders of code with one job each: `users`, `catalog`, `orders`, `payments`. In a monolith they are all packaged into one **deployable**, the single thing you build and start on a server.

```python
# orders module, inside the same program as payments
def place_order(user, cart):
    order = save_order(user, cart)
    payments.charge(order)   # an ordinary function call
    return order
```

**Why a monolith is a good default.**
- **Simple to build and run.** One codebase, one build, one thing to deploy and watch. A new developer can run the whole product on a laptop.
- **Fast, reliable calls.** When `orders` needs `payments`, it calls a function in the same process (the same running program). No network, so the call cannot time out or get lost.
- **One transaction.** Saving the order and recording the charge can be one database **transaction**: both happen or neither does. No half-finished orders.
- **Easy to debug and test.** One log, one stack trace from the request to the bug.

**What it costs as it grows.**
- **Every change redeploys everything.** Fix one line in `payments` and you rebuild and restart the whole app.
- **It scales as a whole.** If only the catalog is busy, you still run more copies of the entire app. That works, but wastes some resources.
- **One failure can take down everything.** A crash or memory leak in one module stops the whole process, including checkout.
- **Boundaries blur.** With many teams in one codebase, modules start reaching into each other's code and tables, and changes get risky.

**Keep it modular.** A well-organised monolith keeps clear module boundaries: each module exposes a few functions and owns its own tables. This is called a **modular monolith**. It keeps the simplicity today and makes splitting into separate services possible later, if a real need appears.

Many large products run successfully as monoliths. Choose it unless you have a concrete reason, such as many teams blocking each other's releases, to split.

> A monolith is one deployable unit containing every module, usually with one database. Its strengths are simplicity: one build and deploy, fast in-process calls, single transactions and easy debugging. Its costs are whole-app redeploys, scaling as one unit and shared failure.
