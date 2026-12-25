**Model compression** makes a trained network smaller and faster, so it fits on a phone or answers quickly, while keeping most of its accuracy. Three standard techniques: pruning, quantization and distillation.

Why care: "how would you shrink a model to run on a phone?" and "quantization vs distillation?" are common questions once you move from training to deployment.

**1. Pruning: remove weights that barely matter.** Many trained weights are close to zero, so they hardly change the output. Set the smallest ones (by absolute value) to exactly zero, say half of them, then fine-tune briefly so the remaining weights compensate. Zeros compress well and can be skipped. Removing whole neurons or filters rather than single weights gives a genuinely smaller layer that runs faster on ordinary hardware.

**2. Quantization: store each number in fewer bits.** Weights are normally 32-bit floating-point numbers. Quantization maps them to 8-bit integers using a scale. Example with scale 0.01: `0.83 → 83`, `−0.412 → −41`, `0.337 → 34`. To use a weight, multiply back: `34 × 0.01 = 0.34`, a small rounding error. Going from 32 to 8 bits makes the model **4× smaller**, and integer arithmetic is faster on many chips. Accuracy usually drops only a little; if it drops more, the model can be trained with the rounding simulated so it learns to tolerate it.

**3. Distillation: train a small student to copy a big teacher.** Run the big, accurate teacher on the training data and record its output probabilities, for example *cat 0.70, dog 0.25, car 0.05*. Train a much smaller student network to match those probabilities, not just the hard label "cat". The soft probabilities carry extra knowledge: this image looks a bit like a dog and nothing like a car. The student can have a completely different, simpler architecture.

**Choosing.** Pruning and quantization shrink the *same* model; quantization is often the quickest win. Distillation builds a *new, smaller* model, so it can give the biggest size reduction but needs a training run. They combine well: distil, then prune and quantize the student. Always re-measure accuracy, size and speed on the target device afterwards.

> To shrink a model: prune near-zero weights, quantize 32-bit floats to 8-bit integers (4× smaller, faster integer math), or distil a big teacher into a small student trained on its output probabilities. They can be combined; always re-measure accuracy and latency on the target device.
