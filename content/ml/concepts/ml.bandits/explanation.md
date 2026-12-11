A **multi-armed bandit** is a way to choose between several options while you are still learning which is best. The name comes from slot machines, nicknamed one-armed bandits.

Why care: "bandit vs A/B test?" is a common experimentation interview question, and bandits run many real systems that pick headlines, promotions and recommendations.

**The dilemma.** Each option is an **arm**. Each trial, you pull one arm and see a reward, such as a click or no click. You face a trade-off:
- **explore**: try arms you know little about, to learn;
- **exploit**: play the arm that looks best so far, to win now.

Only exploiting can lock you onto an arm that got lucky early; only exploring wastes trials on known-bad arms.

**Epsilon-greedy, the simplest strategy.** Keep each arm's win rate so far. On most trials, say 90%, play the arm with the best rate. On the other 10% (epsilon, ε), pick an arm at random.

A run (simulated; true win chances 30%, 50% and 70%, unknown to the player): after 30 pulls, arm B looks best because it got lucky early. Random exploring keeps giving C a few tries, its estimate climbs, and by pull 150 most pulls go to C. After 600 pulls, C got about 9 in 10 pulls, for 400 wins. Splitting evenly, like an A/B test, would expect about 300.

**Thompson sampling** is a smarter rule. Keep a range of plausible win rates for each arm, wide when you have little data. Each trial, draw one random guess from each arm's range and play the arm with the highest guess. Uncertain arms get tried just often enough.

**Bandit vs A/B test.**

| | A/B test | bandit |
|---|---|---|
| traffic split | fixed and equal | shifts toward the winner |
| goal | measure the difference precisely | earn the most during the test |
| wasted trials on losers | many | few |
| best for | decisions you must understand and defend | short-lived choices, many options |

Bandits need rewards that arrive quickly and stay stable mid-test.

> "A bandit balances exploring and exploiting, shifting traffic to the arm that looks best while it learns, for example epsilon-greedy or Thompson sampling. It wastes fewer trials than an A/B test, but an A/B test gives a cleaner, unbiased measure of the difference."
