A **convolution** slides a small grid of weights over an image and, at every position, multiplies and adds to get one number. The grid of results shows **where** a pattern appears.

Why care: convolution is the building block of convolutional neural networks (CNNs), the classic image models.

**The filter.** A **filter**, also called a **kernel**, is a small grid of weights, often 3 × 3. Here is one that looks for a vertical edge, dark on the left and bright on the right:

```text
-1  0  +1
-1  0  +1
-1  0  +1
```

**Slide, multiply, add.** Put the filter on the top-left 3 × 3 patch. Multiply each pixel by the weight on top of it, and add the nine products (plus a bias) into one number. Then slide the filter one pixel right and do it again, row by row, until it has visited every position.

**The feature map.** Writing those numbers in the same layout gives a new, smaller grid called a **feature map**. With the edge filter above, a flat patch (all the same brightness) gives 0, because the −1s cancel the +1s. A patch with dark pixels on the left and bright ones on the right gives a large number. So the feature map lights up exactly along the edge.

**Weight sharing.** The same nine weights are used at **every** position. This is the key difference from a fully connected layer:

- **Few weights**: 9 per filter, whatever the image size, instead of millions.
- **Neighbours matter**: each output looks only at a small patch of touching pixels.
- **Found anywhere**: a pattern learned in one corner is detected in every other place too.

**Learned, not designed.** Nobody writes the edge filter by hand. The weights start random and backpropagation tunes them; early filters usually end up detecting edges and textures.

**Many filters.** A real layer has many filters, say 32, each making its own feature map; they are stacked into 32 output **channels**. On a colour image each filter is 3 × 3 × 3, so it adds over the red, green and blue channels at once.

> "A convolution layer slides small learned filters over the image; at each position it multiplies the patch by the weights and sums them, producing a feature map that is high where the pattern appears. The same weights are shared across positions, so it has few parameters and finds patterns anywhere."
