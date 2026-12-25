An A/B test needs **enough users to see the effect you care about**, decided before the test starts.

Why care: too few users and a real improvement hides in the noise; too many and you waste weeks. "How many users does this test need?" is a standard experimentation interview question.

**Four inputs.**

1. **α (alpha)**: the false-alarm rate you accept, usually 0.05.
2. **Power**: the chance of catching a real effect, usually 80%.
3. **Variance (σ²)**: how noisy the metric is per user. For a conversion rate p it is p(1 − p): 0.09 at 10%.
4. **MDE (minimum detectable effect)**: the smallest lift worth detecting, set by the business. Here: +1 percentage point.

**Why the numbers work.** Picture every lift the test could observe. If the change does nothing, observed lifts pile up around 0. If it truly adds +1 point, they pile up around +1. Each pile's width shrinks with the square root of the number of users. With 2,000 users per group the piles overlap and power is only 18%. With about 14,100 per group they separate enough for 80% power.

**The rule of thumb** (α = 0.05, power 80%):

```text
n per group ≈ 16 × σ² / MDE²
            = 16 × 0.09 / 0.01² ≈ 14,400   (exact: 14,128)
```

**What follows from it.**
- **Halve the MDE → 4× the users** (MDE is squared). Detecting +0.5 points needs about 56,500 per group.
- **Halve the variance → half the users.** That is why teams use variance-reduction tricks such as CUPED, and why noisy metrics like revenue need big samples.
- **Duration** = users needed ÷ daily traffic. 28,300 users at 5,000 a day is about 6 days; run a whole week to cover weekdays and weekends.

Choose the MDE from what matters to the business, not from the traffic you happen to have. If the needed sample is impossible, test a bolder change or a less noisy metric.

> "Fix α, power and the minimum detectable effect, estimate the metric's variance, and compute n per group ≈ 16σ²/MDE² for 5% significance and 80% power. Halving the effect you want to detect quadruples the sample; lowering variance shrinks it."
