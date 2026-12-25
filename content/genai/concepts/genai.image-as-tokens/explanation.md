A transformer reads a **sequence of token vectors**. A **vision transformer** reads an image by cutting it into small squares, called **patches**, and treating each patch as one token.

Why care: "How does a transformer read an image?" and "What is a patch embedding?" are standard senior questions about multimodal models.

**Step 1: cut into patches.** A common setup cuts a 224 × 224 pixel image into squares of 16 × 16 pixels. That gives a grid of 14 × 14 = 196 patches, read left to right, top to bottom.

```python
import numpy as np
img = np.random.rand(224, 224, 3)    # height, width, 3 colour channels
P = 16                               # patch size
patches = img.reshape(224 // P, P, 224 // P, P, 3).swapaxes(1, 2).reshape(-1, P * P * 3)
print(patches.shape)                 # (196, 768): 196 patches, 768 numbers each
```

**Step 2: patch embedding.** Each patch is flattened into one list of numbers: 16 × 16 pixels × 3 colours = 768 numbers. It is multiplied by one **learned matrix**, the same for every patch, giving a vector as wide as the model's token vectors. This is the **patch embedding**: the image's version of looking up a word's embedding.

**Step 3: add positions.** Attention by itself ignores order, so a learned **position embedding** is added to each patch vector to record where it sat in the grid.

**Step 4: ordinary transformer blocks.** From here the patches are just tokens. Attention lets every patch look at every other patch, so a patch showing an ear can relate to a patch showing an eye across the image. In a vision-language model, a small extra layer maps the resulting vectors into the language model's space, and they sit in the sequence next to the text tokens.

**The cost.** Patch count grows with the image's **area**. Double the side to 448 pixels and you get 28 × 28 = 784 patches, **4×** the tokens. Attention compares every pair of tokens, so that part of the work grows about 16×. That is why systems resize, crop or tile large images, and why images can cost many tokens.

> A vision transformer cuts the image into fixed-size patches, flattens each and multiplies it by a learned matrix to get patch embeddings, adds position embeddings, then runs normal transformer blocks. Tokens grow with image area, so double resolution means 4× tokens.
