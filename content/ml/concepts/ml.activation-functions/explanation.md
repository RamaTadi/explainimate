An **activation function** is a fixed curve that each neuron applies to its weighted sum before passing it on. Its job is to make the network **nonlinear**: able to learn curves, not only straight lines.

Why care: "why do we need activation functions?" and "why ReLU over sigmoid?" are two of the most common deep learning interview questions.

**Without them, layers collapse.** A layer with no activation only multiplies by weights and adds a bias. That is a linear function. Stack two:

```text
h = 2x + 1
y = 3h − 2  =  3(2x + 1) − 2  =  6x + 1
```

Two layers gave just another straight line. This holds for any number of layers: without activations, a deep network is no more powerful than one linear layer. Put a nonlinear activation between the layers and the line can bend. Many bends combined can follow almost any shape.

**The three you need to know.**
- **Sigmoid**: squashes any number into 0 to 1. Useful at the output when you want a probability.
- **Tanh** (hyperbolic tangent): the same S-shape, but from −1 to 1 and centred on 0.
- **ReLU** (rectified linear unit): max(0, z). Negatives become 0, positives pass unchanged.

For an input of 2: sigmoid gives 0.88, tanh gives 0.96 and ReLU gives 2.

**Why ReLU for hidden layers.** Training sends a learning signal backwards through every layer, and each layer multiplies it by the **slope** of its activation at that point. Sigmoid's slope is at most 0.25, and almost 0 where the curve goes flat, for inputs far from 0. Multiply several small slopes together and the signal fades to nearly nothing, so early layers barely learn. ReLU's slope is exactly **1** for any positive input, so the signal passes through intact. ReLU is also very cheap to compute.

ReLU's weakness: for negative inputs its slope is 0. A neuron whose sum is always negative outputs 0 and stops learning. Variants that keep a small slope for negatives exist for this reason.

**Rule of thumb.** Use ReLU in hidden layers. Choose the output activation by the task: sigmoid for a yes/no probability, none for predicting a number.

> "Without activations, stacked layers collapse into one linear function, so depth adds nothing. Activations add the nonlinearity that lets networks fit curves. Hidden layers usually use ReLU because its slope is 1 for positive inputs, while sigmoid and tanh flatten out and shrink the learning signal."
