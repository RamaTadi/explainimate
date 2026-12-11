A **convolutional neural network (CNN)** turns an image into a label by stacking a few simple layers: **convolution, pooling, convolution, pooling, then dense layers** at the end.

Why care: "walk me through a CNN" is one of the most common deep learning questions, usually followed by "why does it have fewer parameters than an MLP?"

**A small example** for 32 × 32 colour images and 10 classes (illustrative sizes):

```text
input            32 x 32 x 3
conv 16 filters  32 x 32 x 16   edges, colour blobs
max pool 2x2     16 x 16 x 16
conv 32 filters  16 x 16 x 32   corners, textures, simple shapes
max pool 2x2      8 x  8 x 32
flatten          2048 numbers
dense            10 scores -> probabilities
```

**The conv-pool blocks.** Each convolution layer slides small filters over its input and applies ReLU (negative values become 0). Each pooling layer halves the width and height. Two trends show up: the maps get **smaller**, and the number of **channels grows**, because deeper layers learn more kinds of pattern.

**The feature hierarchy.** First-layer filters look at tiny 3 × 3 patches, so they can only learn edges and colour blobs. A second-layer filter looks at 3 × 3 patches of those maps, after pooling, so it covers a bigger area of the original image and combines edges into corners and simple shapes. Deeper layers combine shapes into **object parts** such as eyes or wheels. Nobody designs this: it emerges from training.

**The classifier at the end.** The last maps are **flattened** into one list of numbers. Dense (fully connected) layers combine those features into one score per class, and softmax turns the scores into probabilities. So the conv part is a **feature extractor** and the dense part is a **classifier**, trained together with backpropagation.

**Why so few parameters.** A filter's weights are shared across every position, so a conv layer's size depends only on its filter size and number of filters, not on the image size:

```python
print(3*3*3*16 + 16)     # 448 parameters in conv layer 1
print(3072*1000 + 1000)  # 3073000 for one dense layer of 1000 on raw pixels
```

> "A CNN stacks conv + ReLU and pooling blocks that turn pixels into a hierarchy of features, edges then shapes then parts, while maps shrink and channels grow. Then it flattens into dense layers that output class probabilities. Shared filters keep the parameter count small."
