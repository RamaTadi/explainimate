To a computer, an image is just a **grid of numbers**. Each tiny square, a **pixel**, stores how bright it is.

Why care: every vision model starts from these numbers, and "why not feed an image into a plain MLP?" is the classic question that leads to convolutional networks.

**Grayscale.** A black-and-white image stores one number per pixel, usually from 0 (black) to 255 (white). A 6 × 6 picture is a 6 × 6 grid of 36 numbers.

**Colour.** A colour image stores three numbers per pixel: how much **red, green and blue** light it has. So it is three grids stacked together, called **channels**. A grid of numbers with more than two dimensions is called a **tensor**, and a colour photo is a tensor of shape height × width × 3:

```python
print(224 * 224 * 3)    # 150528 numbers in one small photo
```

**Feeding it to an MLP.** A multilayer perceptron (MLP) wants one flat list of inputs. So we **flatten** the grid: lay row 1, then row 2, and so on, end to end. Three problems appear.

1. **Neighbours are lost.** Two pixels directly above each other end up a whole row apart: 224 positions apart in a 224-wide photo. The MLP treats every input as unrelated. It has no idea which pixels touch, yet edges and shapes are made of touching pixels.
2. **Too many weights.** In an MLP every input connects to every hidden neuron with its own weight. One hidden layer of 1,000 neurons on that photo needs about **150 million** weights. That is slow to train and easy to overfit.
3. **Nothing is shared across positions.** A face learned in the top-left corner means nothing to the weights that look at the bottom-right. Move the face by one pixel and many inputs change, so the network must learn the same pattern again at every place it could appear.

**What we want instead:** a layer that looks at small patches of neighbouring pixels and reuses the same few weights everywhere in the image. That is exactly what **convolution** does, which is the next concept.

> "An image is a height × width × channels tensor of pixel values. Flattening it for an MLP throws away which pixels are neighbours, needs millions of weights, and forces the network to relearn each pattern at every position. CNNs fix this with small shared filters."
