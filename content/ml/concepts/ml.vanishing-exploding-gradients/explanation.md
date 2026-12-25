In a deep network, the gradient reaching the first layers can become **tiny (vanishing)** or **huge (exploding)**, because backpropagation multiplies it by one factor per layer.

Why care: this is why deep networks were hard to train, and "what is the vanishing gradient problem, and how do you fix it?" is a standard interview question.

**The mechanism.** On the way back from the loss, each layer multiplies the gradient by its **local slope**: roughly its weight times the slope of its activation. Ten layers mean ten multiplications. Repeated multiplication either shrinks or grows fast:

```python
print(0.25 ** 10)   # 9.5e-07  vanishes
print(1.0 ** 10)    # 1.0      stays healthy
print(1.5 ** 10)    # 57.7     explodes
```

**Vanishing.** The sigmoid activation squashes numbers into 0 to 1, and its slope is **at most 0.25** (and near 0 when the input is large). With weights around 1, every layer cuts the gradient to a quarter or less. After 10 layers the first layer gets about a millionth of the signal. Its weights barely move, so the early layers stop learning and the loss stalls.

**Exploding.** If the factors are above 1, for example from large weights, the gradient grows layer after layer. Updates become huge, the loss jumps around, and the numbers can overflow to NaN ("not a number").

**The fixes**, each one keeping the per-layer factor close to 1:

- **ReLU** activation: its slope is exactly 1 for positive inputs, so it does not shrink the gradient.
- **Careful weight initialization** (Xavier or He): pick the starting scale of the weights so signals neither shrink nor grow.
- **Normalization layers** such as batch norm: keep each layer's outputs at a steady scale.
- **Skip (residual) connections**: let the gradient bypass layers along a path with factor 1.
- **Gradient clipping** (for exploding): cap the gradient's size before each update.

**How to spot it.** Print the gradient size per layer. Gradients that fall by orders of magnitude toward the input mean vanishing; a loss that suddenly becomes NaN usually means exploding.

> Backpropagation multiplies the gradient by each layer's local slope, so over many layers it shrinks toward zero if the factors are below 1, as with sigmoid, or blows up if above 1. Fixes: ReLU, Xavier/He initialization, normalization, residual connections, and gradient clipping.
