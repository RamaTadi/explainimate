A diffusion model makes an image by removing noise step by step. In a **text-to-image** model, the text prompt steers **every one of those steps**, and one dial, the **guidance scale**, decides how hard.

Why care: "How does a text prompt steer an image?" and "What is guidance scale?" are the two standard follow-ups to "How does diffusion work?".

**Step 1: the prompt becomes vectors.** A **text encoder**, a model trained to embed text, turns "a red bicycle on a beach" into a set of vectors.

**Step 2: every denoising step sees them.** The denoiser gets the prompt vectors along with the noisy image, at every step, and pays attention to them when it predicts the noise to remove. It was trained on millions of images with captions, so removing "the noise that doesn't fit this caption" pulls the image toward what the caption describes.

**Step 3: guidance pushes harder.** On its own, that pull is weak. So models use **classifier-free guidance**. During training the caption is sometimes left out, so the same network also learns to predict noise with an **empty prompt**. At generation, each step makes two predictions, with and without the prompt. Their difference is "what the prompt adds", and the step exaggerates it:

```python
def guide(uncond, cond, scale):
    return [u + scale * (c - u) for u, c in zip(uncond, cond)]

uncond = [0.2, 0.1]   # noise predicted with an empty prompt (illustrative)
cond = [0.5, 0.3]     # noise predicted with "a red bicycle on a beach"
for s in [1, 7]:
    print(s, [round(v, 2) for v in guide(uncond, cond, s)])
# 1 [0.5, 0.3]
# 7 [2.3, 1.5]
```

**The guidance scale** is that multiplier. At 1 there is no extra push. Moderate values follow the prompt clearly. Very high values follow it rigidly: less variety between images, and over-saturated, harsh-looking results.

**Negative prompts** reuse the trick. Put "blurry, text" where the empty prompt was, and each step is pushed **away** from those things.

**Writing prompts.** The model learned from captions, so it responds to concrete visual words: the subject, style, composition and lighting ("a red bicycle on a beach, watercolour, wide shot, sunset light").

> A text encoder turns the prompt into vectors that the denoiser attends to at every step. Classifier-free guidance predicts the noise with and without the prompt and exaggerates the difference; the guidance scale sets how much, trading variety for prompt-following.
