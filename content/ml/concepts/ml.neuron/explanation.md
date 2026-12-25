An **artificial neuron** is the building block of a neural network. It takes a few numbers in and gives one number out, in three moves: **weigh, sum, squash**.

Why care: every neural network, from a tiny classifier to a large language model, is built from this one unit. "What is a neuron?" is often the first deep learning interview question.

**The three moves.** Suppose a neuron gets three inputs: 2, 1 and 3.

1. **Weigh.** Each input has its own **weight**, a number that says how much that input matters and in which direction. Weights 0.5, −1 and 0.25 turn the inputs into 1, −1 and 0.75. A negative weight pushes the result down.
2. **Sum.** Add the products, then add the **bias**, one extra number that shifts the total up or down. With bias 0.5: z = 1 − 1 + 0.75 + 0.5 = **1.25**. This score z is a dot product of inputs and weights, plus the bias.
3. **Squash.** Pass z through an **activation function**, a fixed curve that reshapes the score. With the sigmoid, which squashes any number into 0 to 1: sigmoid(1.25) ≈ **0.78**. That is the neuron's output.

```python
import math
x = [2, 1, 3]; w = [0.5, -1, 0.25]; b = 0.5
z = sum(xi * wi for xi, wi in zip(x, w)) + b
print(z, round(1 / (1 + math.exp(-z)), 2))   # 1.25 0.78
```

**You have seen this before.** A linear score passed through a sigmoid is exactly logistic regression. So **one neuron with a sigmoid is logistic regression**. The new power of neural networks comes from wiring many neurons together in layers, so later neurons build on what earlier ones found.

**Where the numbers come from.** Nobody picks the weights and bias by hand. They are the neuron's parameters: training starts them at small random values and adjusts them with gradient descent to lower the loss. The activation function, by contrast, is chosen by the designer and stays fixed.

The name comes loosely from brain cells, which add up incoming signals and "fire" when the total is strong. The resemblance ends there.

> "A neuron multiplies each input by a weight, adds them up with a bias, and passes the result through an activation function such as the sigmoid. With a sigmoid, one neuron is logistic regression; networks stack many of them in layers, and training learns the weights."
