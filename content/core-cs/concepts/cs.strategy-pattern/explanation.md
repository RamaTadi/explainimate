The **strategy pattern** puts each way of doing a job, such as each pricing rule, into its own interchangeable piece with the same interface. The object that does the job holds one piece and can swap it at run time.

Why care: "What is the strategy pattern?" and "strategy vs state?" are common design questions, and the pattern is the standard cure for a growing `if`/`elif`.

Without it, one function knows every rule:

```python
def pay(total, kind):
    if kind == "regular":
        return total
    elif kind == "sale":
        return total * 0.8
    elif kind == "member":
        return total - 10
```

Every new rule edits, and risks breaking, this one function.

With the pattern, each rule is a **strategy**: a separate piece that takes a total and returns a price.

```python
def regular(total): return total
def sale(total): return total * 0.8
def member(total): return total - 10

class Checkout:
    def __init__(self, pricing):
        self.pricing = pricing         # the current strategy
    def pay(self, total):
        return self.pricing(total)     # hand the work to it

c = Checkout(regular)
print(c.pay(100))    # 100
c.pricing = sale     # swap at run time
print(c.pay(100))    # 80.0
```

How it works: `Checkout` is the **context**. It does not know any pricing rule. It just calls whatever strategy it holds right now. Swapping the strategy changes the result of the very same call. Adding a holiday discount means writing one new function; `Checkout` never changes. In Python a strategy can simply be a function; in languages like Java it is usually a small class that implements a shared interface.

**Strategy vs state.** Both keep a replaceable behaviour object inside a context. In strategy, the **caller chooses** the algorithm from outside, and the strategies are independent. In the state pattern, the object **switches its own behaviour** as its internal state changes. For example, an order moving from paid to shipped changes what `cancel()` does, and the states decide which comes next.

> The strategy pattern puts interchangeable algorithms behind one interface; a context holds one and delegates to it, so you can swap it at run time and add new ones without changing the context. In state, the object switches behaviour itself.
