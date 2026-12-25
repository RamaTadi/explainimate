A **pooling** layer makes a feature map smaller by replacing each small patch with one summary number. The most common kind, **max pooling**, keeps the largest number in each patch.

Why care: almost every classic convolutional neural network (CNN) alternates convolution and pooling, and "what does max pooling do?" is a standard question.

**Example.** A 4 × 4 feature map, the output of a convolution filter. Each number says how strongly the filter's pattern was found at that spot. Max pooling with a **2 × 2 window and stride 2** cuts it into four patches that do not overlap and keeps the maximum of each:

```text
1 3 | 2 0
5 6 | 1 2        6  2
----+----   ->
0 2 | 8 4        2  8
1 1 | 3 7
```

The 4 × 4 map becomes 2 × 2: width and height are halved, and three quarters of the numbers are dropped. Each channel is pooled on its own, so the number of channels stays the same.

**No weights.** Pooling is a fixed rule. There is nothing to learn, so it adds no parameters.

**What it keeps.** A big value means "the pattern is here". Max pooling keeps the message **"the pattern was found somewhere in this patch"** and throws away exactly where. That gives three benefits:

- **Tolerance to small shifts.** If the object moves by a pixel and the strong value stays inside its patch, the output does not change.
- **Less computation.** Later layers work on maps a quarter of the size.
- **A wider view.** After pooling, a 3 × 3 filter in the next layer covers a larger area of the original image, so deeper layers can see bigger shapes.

**Other kinds.** **Average pooling** keeps the mean of each patch instead, a smoother summary; the example above would give 3.75, 1.25, 1 and 5.5. **Global average pooling** averages a whole map into a single number per channel, and is often used just before the final layer.

Some modern networks skip pooling and shrink maps with a stride-2 convolution instead, which learns how to downsample.

> "Max pooling slides a 2 × 2 window with stride 2 over each feature map and keeps the largest value, halving width and height. It has no weights, cuts computation, widens what later layers see and makes the network tolerant to small shifts."
