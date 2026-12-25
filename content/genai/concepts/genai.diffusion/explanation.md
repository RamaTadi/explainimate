A **diffusion model** makes an image by starting from pure random noise, like TV static, and removing a little of the noise at a time, over many steps, until a clean new image is left.

Why care: "How does an image diffusion model work?" is the standard question about image generation, and most modern image generators are diffusion models.

**Training: learn to spot noise.** First comes a fixed recipe that needs no learning, the **forward process**. Take a real image and mix it with random noise. At a low noise level the image is still clear; at the highest it is pure static:

```python
import numpy as np
rng = np.random.default_rng(0)
image = np.array([0.0, 1.0, 1.0, 0.0])        # a tiny 4-pixel "image"
noise = rng.standard_normal(4)                 # random noise, drawn once
for keep in [1.0, 0.5, 0.0]:                   # how much of the image is left
    noisy = np.sqrt(keep) * image + np.sqrt(1 - keep) * noise
    print(keep, noisy.round(2))
# 1.0 [0. 1. 1. 0.]
# 0.5 [0.09 0.61 1.16 0.07]
# 0.0 [ 0.13 -0.13  0.64  0.1 ]
```

A neural network, the **denoiser**, is shown the noisy image and the noise level, and is trained to **predict the noise** that was added. Its error against the real noise is the loss. After millions of images at every noise level, it knows what real images look like at every stage of corruption.

**Generation: run it backwards.** Draw fresh random noise. Ask the denoiser what noise it sees, subtract part of it, and repeat. Each step leaves a slightly cleaner image; after tens of steps an image appears that was never in the training data. Different starting noise gives a different image, which is where the variety comes from. A text prompt can steer every step, which is how text-to-image works.

**Why many small steps?** Painting a whole image in one go is hard. Removing a little noise from an almost-clean image is easy. Splitting the job into many easy steps gives high quality and stable training.

**The cost.** Every image needs one pass through the network per step, often tens of passes, so diffusion is slower than models that generate in one pass. Practical systems speed it up by working on a small compressed version of the image and using fewer, smarter steps.

> A diffusion model learns to predict the noise added to training images. To generate, it starts from random noise and removes predicted noise step by step until an image appears. Many small steps give quality and variety but make generation slow.
