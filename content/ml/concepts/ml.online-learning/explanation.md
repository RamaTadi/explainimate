A deployed model goes stale as the world drifts, so it must be refreshed. There are two broad ways: **retrain it from time to time**, or **let it learn continuously**.

Why care: "how often should you retrain?" and "online learning vs periodic retraining?" are common MLOps (machine-learning operations) interview questions. The answer is a trade-off, not a number.

**Periodic retraining.** Collect new labelled examples, then fit a fresh model on a recent window of data, for example the last 90 days. Test it on held-out recent data, compare it with the current model, and swap it in only if it is better. Accuracy then follows a **sawtooth**: it drops slowly between retrains and jumps back after each one.

Two common triggers:
- **scheduled**: every night or every week;
- **triggered**: when a drift monitor or a performance alert fires.

**Online learning.** The live model takes **one small gradient-descent step** for each new labelled example as it arrives, just like stochastic gradient descent, but on a never-ending stream. Example: an ad-click model learns from each click within minutes. It tracks change fastest, so its accuracy line stays close to the top.

**The costs of online learning.**
- **Bad data flows straight in.** A logging bug, or attackers feeding in fake examples, changes the live model before anyone notices.
- **No test before each update.** You cannot run a full evaluation for every step, so you rely on live monitoring and automatic rollback.
- **It needs labels fast.** If the true answer arrives weeks later, such as whether a loan is repaid, there is nothing to learn from yet.
- It is harder to reproduce: the model is different every minute.

**How to choose.**
- The world changes slowly, or labels arrive late: periodic retraining, scheduled or triggered.
- The world changes within hours and labels arrive within minutes, as with clicks, news or fraud patterns: online learning, with guards such as small step sizes, input checks and snapshots to roll back to.

Many teams combine both: a periodic full retrain plus light online updates in between.

> "Periodic retraining refits on recent data on a schedule or when a monitor fires, and is tested before deployment. Online learning updates the model per example, tracking fast change, but needs quick labels and guards against bad data. Choose by how fast the world changes and labels arrive."
