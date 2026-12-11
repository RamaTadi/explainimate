An **optimizer** is the rule that turns gradients into weight updates. Plain SGD (stochastic gradient descent) takes a step against the gradient. **Momentum**, **RMSProp** and **Adam** change that step to train faster and more steadily.

Why care: "SGD vs Adam?" and "What does momentum do?" are common interview questions, and choosing an optimizer is one of the first decisions in any deep-learning project.

**The problem: a narrow valley.** Loss surfaces are often steep in one direction and gentle in another. Plain SGD uses **one learning rate for every weight**:

```text
w ← w − lr × gradient
```

The rate must be small enough not to blow up in the steep direction. So SGD bounces from wall to wall across the valley, and crawls along its gentle floor.

**Momentum: remember the direction.** Keep a running sum of recent gradients, called the velocity, and step along that:

```text
v ← β × v + gradient          β is usually about 0.9
w ← w − lr × v
```

Across the valley the gradient flips sign every step, so those pushes **cancel**. Along the valley it points the same way every step, so those pushes **add up**. Like a heavy ball, the path smooths out and speeds up.

**RMSProp: a step size for each weight.** Keep a running average of each weight's squared gradient, and divide by its square root:

```text
s ← 0.9 × s + 0.1 × gradient²
w ← w − lr × gradient / √s
```

A weight with large gradients, the steep direction, gets smaller steps. A weight with small gradients gets bigger ones. Every weight moves at a similar pace.

**Adam = momentum + RMSProp.** It uses the momentum average as the direction and divides by the RMSProp size. It works well with little tuning, so it is a common default. In the lesson's valley, Adam's first steps are equal on both axes, though one gradient is 4 times the other.

**No optimizer always wins.** In that toy valley, after 20 steps, momentum reaches the bottom while SGD and Adam are still on their way. Well-tuned SGD with momentum often generalizes as well as Adam or better, especially for image models. Adam is the safe first choice when you cannot tune much.

> An optimizer turns gradients into updates. Momentum averages past gradients so oscillations cancel and consistent directions accelerate. RMSProp scales each weight's step by its recent gradient size. Adam combines both and is a robust default, though tuned SGD with momentum can generalize better.
