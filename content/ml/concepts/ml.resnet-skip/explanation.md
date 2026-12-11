A **skip connection** carries a block's input around its layers and **adds it back** to their output. A block built this way is a **residual block**, and a network made of them is a **ResNet** (residual network).

Why care: residual connections are why networks can be 50 or 100+ layers deep, and a common interview question.

**The problem.** In principle a deeper network should do at least as well as a shallower one: the extra layers could just pass their input through. In practice, stacking more plain layers often made even the **training** error worse. That is not overfitting; the network simply fails to train well, partly because gradients vanish over many layers.

**The block.** The input x goes through two layers (for example convolution, ReLU, convolution), giving F(x). A shortcut carries x around them unchanged. Then the two are added:

```text
output = F(x) + x       (then ReLU)
```

**Why it helps, reason 1: learning the change is easy.** The layers no longer have to produce the whole output, only the **residual**, the difference between what we want and x. If a block is not needed, its weights can shrink to zero. Then F(x) = 0 and the block outputs x unchanged: it does no harm. So adding blocks should not make the network worse.

**Reason 2: a gradient highway.** In backpropagation the gradient of F(x) + x splits in two. One copy goes back through the layers. The other goes back through the shortcut **unchanged**, multiplied by exactly 1. Stack many blocks and there is always a route from the loss to the early layers that skips every layer's multiplication. In a plain network the gradient is multiplied by every layer's factor in turn, for example 0.5 each over 10 layers:

```python
print(0.5 ** 10)   # 0.000977: vanished
```

Along the shortcuts of a residual network, that route keeps a factor of 1.

**Shapes must match.** Adding needs F(x) and x to have the same shape. When a block changes the number of channels or halves the size, the shortcut uses a small 1 × 1 convolution to reshape x first.

> "A residual block outputs F(x) + x: a skip connection adds the input to the layers' output. The layers only learn the change, a block can easily become the identity, and the gradient flows back through the shortcuts unchanged, so very deep networks train well."
