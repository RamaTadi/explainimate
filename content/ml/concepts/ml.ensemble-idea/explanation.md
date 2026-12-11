An **ensemble** is a group of models whose predictions are combined: averaged when they predict numbers, or put to a **majority vote** when they predict classes. The combined answer is usually better than what a typical single member gives.

Why care: ensembles (random forests, boosted trees) are the strongest models for table-shaped data, and "why does combining models help?" is a standard interview question.

**The smallest example: a crowd guessing.** Nine people guess how many sweets are in a jar that holds 500 (illustrative numbers):

```text
guesses:  620  430  555  385  470  590  445  535  505
typical single guess:   64 sweets off
average of all nine:   504, only 4 off
```

**Why it happens.** Each guess is the truth plus that person's own error. Some guess too high, some too low. When the errors are **independent**, meaning one person's mistake tells you nothing about another's, the highs and lows cancel when you average. The more guessers, the more they cancel.

Classes work the same way with a vote. Five models that are each right 70% of the time, making independent mistakes, give a majority vote that is right about 84% of the time.

**The catch: shared mistakes do not cancel.** Suppose every guesser read the same misleading label on the jar and guessed about 150 too high. Now the average is about 650, still 150 off. Averaging removes the errors the members disagree on, not the errors they share.

In the language of bias and variance: averaging reduces **variance**, the scatter caused by each model's particular data, but not **bias**, a mistake every member makes.

**The rule for building ensembles.** Members must be:
- **decent**: each better than random guessing;
- **different**: making different mistakes.

The ensemble methods that follow are recipes for making models different: train each on a different random sample of the data (bagging), also give each a random subset of features (random forests), or train each one to fix the previous ones' mistakes (boosting).

An experienced engineer checks diversity, not just the number of models: ten copies of the same model give the same answer ten times.

> "Ensembles work because independent errors cancel when you average predictions or take a vote, which reduces variance. It only helps if the members are each better than chance and make different mistakes; shared errors, or bias, do not average away."
