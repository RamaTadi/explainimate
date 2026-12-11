The **forward pass** is how a neural network turns inputs into a prediction. In practice each layer is computed with one matrix multiplication, and keeping track of the matrix **shapes** is the key to reading and debugging network code.

Why care: "what shape is the weight matrix?" is a standard interview question, and shape mismatch errors are the most common bug in network code.

**One layer as one formula.** Take a network with 3 input features, a hidden layer of 4 neurons and an output layer of 2. Write one example as a row, x, of shape 1×3. Layer 1 computes

```text
h = activation(x · W1 + b1)
```

- **W1** is **3×4**: one row per input, one column per neuron. Column j holds neuron j's three weights.
- x · W1 is (1×3)·(3×4) = **1×4**: each cell is x dotted with one neuron's column, which is exactly that neuron's weighted sum.
- **b1** has 4 numbers, one bias per neuron, added cell by cell.
- The **activation** is applied to each cell separately, so the shape stays 1×4. Here it is **ReLU** (rectified linear unit): negatives become 0, positives pass unchanged.

With x = [1, 2, 1], the lesson's illustrative weights give z = [2, 2, −3, 2] and h = [2, 2, 0, 2].

**The next layer repeats it.** W2 is **4×2**, because 4 values come in and 2 neurons go out. h · W2 + b2 is (1×4)·(4×2) = **1×2**: the network's two outputs.

**The shape rule.** A weight matrix is always **(neurons in the previous layer) × (neurons in this layer)**. Line the shapes up and the inner sizes must match: 3×4 then 4×2. Layer 1 holds 3×4 weights + 4 biases = 16 parameters.

**Batches.** Stack B examples as the rows of X, shape B×3. The same W1 still works: (B×3)·(3×4) = B×4, one row of hidden values per example. The batch size never appears in any weight shape, which is why one set of weights serves 1 example or 1,000.

Some libraries store W the other way round, outputs × inputs, and multiply by its transpose (rows and columns swapped). The arithmetic is the same.

> "Each layer computes activation(X·W + b). With examples as rows, X is batch × inputs, W is inputs × neurons and b has one bias per neuron, so the output is batch × neurons and feeds the next layer as its input."
