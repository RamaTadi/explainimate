Big-O, Big-Omega and Big-Theta are three ways to **bound** how a function grows. Big-O is a **ceiling**, Big-Omega (written **Ω**) is a **floor**, and Big-Theta (written **Θ**) is both at once: a **tight** fit.

Why care: "what is the difference between O, Theta and Omega?" and "is Big-O the worst case?" are common follow-ups, and the second one catches many candidates.

**Example.** Say an algorithm takes exactly `f(n) = 2n + 5` steps on an input of size `n`.

- **Big-O, upper bound.** Once `n` is at least 5, `2n + 5` stays below `3n`. So `f` grows **no faster than** `n`: it is **O(n)**.
- **Big-Omega, lower bound.** `2n + 5` is always above `n`. So `f` grows **at least as fast as** `n`: it is **Ω(n)**.
- **Big-Theta, tight bound.** `f` is squeezed between `n` and `3n`, so it grows **exactly like** `n`, up to constant factors: **Θ(n)**.

In general, `f` is O(g) if, beyond some starting point, `f` stays below some constant times `g`. Ω flips that to "above". Θ means both hold.

**A loose bound is still true.** `2n + 5` is also **O(n²)**, because `n²` is an even higher ceiling. That statement is correct but says little. Θ is the precise one: it pins the growth shape from both sides.

**Bounds are not cases.** A **case** (best, average, worst) chooses *which inputs* you are talking about. A **bound** (O, Ω, Θ) describes *how that cost grows*. They combine freely. For linear search, which checks items one by one:

```text
best case  (target first):       1 step   -> Θ(1)
worst case (target missing):     n steps  -> Θ(n)
over all inputs:                 O(n) and Ω(1)
```

So "Big-O means worst case" is a mix-up: you can give a Big-O for any case.

**In practice.** Interviewers usually say "Big-O" when they mean the tight bound of the worst case. That is fine. When precision is asked for, name both the case and the bound: "worst case Θ(n)".

> "Big-O is an upper bound, Big-Omega a lower bound and Big-Theta a tight bound, both at once. 2n + 5 is Θ(n), and also O(n²), true but loose. Bounds are separate from cases: linear search is Θ(1) in the best case and Θ(n) in the worst."
