A **GAN** (generative adversarial network) is a pair of neural networks trained against each other, so that one of them learns to create new, realistic data, such as faces that never existed.

Why care: GANs are the classic example of a **generative** model, one that produces new samples instead of predicting labels. "How does a GAN train?" and "why is GAN training unstable?" are common questions for deep-learning roles.

**The two players.**

- The **generator** is a forger. It takes random noise, a list of random numbers, and turns it into a fake sample.
- The **discriminator** is a detective. It looks at a sample, real or fake, and outputs the probability that it is real.

**Training alternates.**

1. **Discriminator step.** Show it a batch of real samples, labelled 1, and the generator's fakes, labelled 0. Update the discriminator by backpropagation so it tells them apart better.
2. **Generator step.** Freeze the discriminator. Make new fakes, pass them through the discriminator, and update only the generator so the discriminator scores the fakes as *real*. The gradient flows backward through the detective into the forger, telling it which way to change its output to look more real.

Repeat. Each time the detective finds a tell-tale difference, the forger learns to remove it. In the ideal end state the fakes match the real data so well that the best possible discriminator can only guess: it outputs **0.5** for everything.

**Why it is unstable.** There is no single loss going down. Each network's goal depends on the other, which keeps changing, so training can oscillate instead of settling. If the discriminator gets too good too fast, the generator's gradient becomes tiny and it stops learning. A common failure is **mode collapse**: the generator finds one kind of output that fools the detective and produces only that. If real data has cats and dogs, it may produce only convincing cats. Practitioners watch sample quality and variety, not just the losses, and tune both networks carefully.

> A GAN trains a generator, which turns noise into fakes, against a discriminator, which classifies real versus fake. They alternate: the discriminator learns to catch fakes, then the generator updates through the discriminator's gradient to fool it. It is unstable because each chases a moving target, and it can mode-collapse.
