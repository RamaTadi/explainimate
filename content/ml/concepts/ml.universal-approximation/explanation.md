A neural network can learn curved patterns only because of its **nonlinear activations**. Each one lets the network bend its output, and enough bends can follow almost any shape.

Why care: "Why does a deep network without activations collapse to a linear one?" is a common fresher question, and the answer explains what activations and depth are for.

**Without activations, depth is useless.** A layer computes `w × x + b`, a linear function. Feed it into another linear layer:

```text
w2 × (w1 × x + b1) + b2  =  (w2 × w1) × x + (w2 × b1 + b2)
```

That is again just `slope × x + intercept`. Stack a hundred such layers and you still have **one straight line** (or a flat plane with many inputs). The extra layers add cost and nothing else.

**Each ReLU unit adds one bend.** ReLU (rectified linear unit) outputs `max(0, z)`: flat at zero, then a straight ramp. So a unit `ReLU(x − b)` is a hinge with its bend at `x = b`. Adding hinges with different bend points and slopes gives a **piecewise-linear** curve: straight pieces joined at the bends.

**More units, closer fit.** Try to match one hump of a sine curve on 0 to π:

- No activation, best straight line: worst error 0.64.
- 1 ReLU unit, 2 pieces: worst error 0.21.
- 3 units, 4 pieces: 0.07.
- 7 units, 8 pieces: 0.02.

The **universal approximation theorem** says this works for any continuous function on a bounded range: one hidden layer with enough units can get as close as you like.

**Then why go deep?** The theorem does not say how many units you need, or whether training will find the right weights. A single layer may need a huge number of units. In a deep network each layer can fold and bend what the previous layer built, so the number of pieces can multiply layer by layer instead of adding up. Deep networks also build features in stages, simple ones first and combinations later. That is why, in practice, deeper networks often learn more with fewer total units.

> Stacked linear layers compose to one linear function, so without activations depth adds nothing. Each nonlinear unit adds a bend; with enough of them one hidden layer can approximate any continuous function. Depth helps because layers compose bends, giving far more pieces per unit.
