A **perceptron** is the simplest neuron: it computes a weighted sum plus a bias, z = w·x + b, and outputs 1 if z ≥ 0, otherwise 0. That all-or-nothing activation is called a **step function**.

Why care: the perceptron shows exactly what one neuron cannot do, and why neural networks need layers. "Why can't a perceptron learn XOR?" is a classic interview question.

**One neuron draws one line.** The inputs where z = 0 form a straight line (with more inputs, a flat plane). Everything on one side gets 1, the other side gets 0. So a perceptron can only solve problems where one straight line splits the classes. Such data is called **linearly separable**.

**AND works.** With two inputs that are 0 or 1, AND outputs 1 only for (1, 1). Weights 1 and 1 with bias −1.5 do it:

```text
x1 x2   z = x1 + x2 − 1.5   output
0  0         −1.5             0
0  1         −0.5             0
1  0         −0.5             0
1  1          0.5             1
```

OR works the same way with bias −0.5.

**XOR does not.** XOR (exclusive or) outputs 1 when exactly one input is 1. Plot the four inputs on a square: the two 1s, (0, 1) and (1, 0), sit on one diagonal; the two 0s, (0, 0) and (1, 1), sit on the other. Any straight line you draw leaves at least one point on the wrong side. No choice of weights can fix that, so a single perceptron cannot learn XOR.

**The fix: a hidden layer.** Use two neurons whose outputs feed a third:
- h1 = OR: fires when x1 + x2 − 0.5 ≥ 0.
- h2 = AND: fires when x1 + x2 − 1.5 ≥ 0.
- output: fires when h1 − h2 − 0.5 ≥ 0, meaning "OR but not AND".

Each hidden neuron draws one line. The output neuron combines them, keeping only the band between the two lines, which is exactly XOR. A layer between input and output is called a **hidden layer**, because its values are neither inputs nor final outputs.

> "A perceptron is one neuron with a step activation, so its decision boundary is a single straight line. XOR's classes sit on opposite diagonals, so no line separates them. Adding a hidden layer lets each neuron draw a line and the next layer combine them."
