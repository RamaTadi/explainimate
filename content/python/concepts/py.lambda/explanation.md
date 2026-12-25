A **lambda** is a tiny function written in one line, with no name, exactly where you need it.

Why care: lambdas are everywhere as `key=` arguments, and "what is a lambda, and lambda vs `def`?" is a common first question.

```python
pairs = [("Bo", 25), ("Ada", 36), ("Cy", 19)]

sorted(pairs, key=lambda p: p[1])
# [('Cy', 19), ('Bo', 25), ('Ada', 36)]   by age
```

`lambda p: p[1]` means "a function that takes `p` and gives back `p[1]`". It is the same as:

```python
def second(p):
    return p[1]

sorted(pairs, key=second)   # same result
```

**How it is built.** The word `lambda`, then the parameters, a colon, and **one expression**. Python wraps that into a function object. When the function is called, it evaluates the expression and **returns it automatically**; there is no `return` keyword. Several parameters work too: `lambda a, b: a + b`.

**What it can't do.** The body must be a single **expression**: something that produces a value, like `p[1]`, `x * 2` or `len(s)`. Statements such as assignments, loops or `return` are not allowed, so `lambda x: y = x` is a `SyntaxError`. A conditional expression is fine: `lambda n: "even" if n % 2 == 0 else "odd"`.

**Lambda vs `def`.** Both create ordinary function objects; a lambda is not faster or special. The differences are style:
- A lambda is **anonymous**. In error messages it shows up as `<lambda>`, which tells you little. A `def` has a name that appears in tracebacks.
- A `def` can hold many lines, a docstring and tests.

Use a lambda for a short throwaway function you pass straight into another call: `key=` for `sorted`, `min` and `max`, or a small callback. If you would give it a name (`square = lambda x: x * x`), write a `def` instead; that is what `def` is for.

**Reading one.** Translate it aloud: "`lambda p: p[1]` → given p, return p[1]". If the sentence gets long, it should be a `def`.

> "A lambda is an anonymous one-expression function, `lambda args: expression`, whose value is returned automatically. It's handy inline, like `key=lambda p: p[1]`. It can't contain statements; for anything longer, reused or worth naming, use `def`."
