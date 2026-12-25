When a filter slides over an image, two settings decide **how big the output is**: how far the filter jumps each time (**stride**), and whether we add a border of zeros first (**padding**).

Why care: you need these to design a network, and "how do you compute the output size of a conv layer?" is a common question with a short formula.

**Start with the plain case.** A 5 × 5 image and a 3 × 3 filter. The filter must fit completely inside the image, so along one row it can sit at only 3 places. The output is 3 × 3: it shrinks.

**Stride** is the step size. With **stride 1** the filter moves one pixel at a time. With **stride 2** it jumps two pixels, so on the same 5 × 5 image it fits at only 2 places per row: a 2 × 2 output.

**Padding** adds a border of zeros around the image before sliding. With **padding 1**, the 5 × 5 image becomes 7 × 7, and a 3 × 3 filter with stride 1 now fits at 5 places: the output stays **5 × 5**. Padding also lets the filter centre on edge pixels, which would otherwise be visited less often. Keeping the size unchanged is called **same padding**: for stride 1 and an odd filter size k, use p = (k − 1) / 2.

**The formula.** With input size n, filter size k, stride s and padding p:

```text
output = floor((n + 2p − k) / s) + 1
```

"floor" means round down. Check it on the three cases:

```text
n=5, k=3, s=1, p=0:  (5 − 3) / 1 + 1      = 3
n=5, k=3, s=2, p=0:  (5 − 3) / 2 + 1      = 2
n=5, k=3, s=1, p=1:  (5 + 2 − 3) / 1 + 1  = 5
```

A bigger one: a 224 × 224 image, a 7 × 7 filter, stride 2, padding 3 gives floor(223 / 2) + 1 = **112**. Stride 2 roughly halves the size. Apply it to height and width separately.

The output's depth is not in this formula: it equals the number of filters in the layer.

> "Output size = floor((n + 2p − k) / s) + 1. Stride is the filter's step size and shrinks the output; padding adds a zero border so edges are covered and, with p = (k − 1) / 2 and stride 1, the size stays the same."
