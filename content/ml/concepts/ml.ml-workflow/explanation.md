Training a model is one step of an ML project, and usually not the longest. The whole project is a **loop** of seven steps.

1. **Frame the problem.** What decision will the prediction drive? What is the label? How will you measure success? Example: "predict which customers will cancel next month, so the support team can call them first."
2. **Get and check the data.** Collect examples, clean them, check that labels are correct, and set aside a **test set**: data the model never trains on, kept for the final check.
3. **Build a baseline.** A **baseline** is the simplest thing that could work: predict the most common answer, predict the average, or apply one obvious rule. Its score is the bar every model must beat.
4. **Train models.** Start simple. Add complexity only when it clearly beats the baseline.
5. **Evaluate.** Score the model on data it has not seen, with a measure tied to the goal from step 1, and look at the examples it gets wrong.
6. **Deploy.** Put the model where its predictions are actually used, for example behind an app.
7. **Monitor.** The world changes: customers, prices and habits drift. Watch the model's results, and when they slip, go back to the data and retrain.

**Why a baseline comes first.** It costs minutes and answers three questions at once.

- Does ML add value? If a fancy model scores 71% and "always predict the common answer" scores 70%, it is not worth running.
- Is something broken? A model that scores **below** the baseline usually has a bug, such as misaligned labels or a broken feature.
- What does a good score mean? "84%" means nothing alone; "84% vs a 70% baseline" does.

**Experienced vs inexperienced.** An inexperienced engineer jumps straight to the most powerful model. An experienced one spends more time on framing, data quality and evaluation, because a wrong label or a leaky test set ruins any model, however advanced.

> An ML project is a loop: frame the problem and metric, get and check the data, build a simple baseline, train, evaluate on held-out data against that baseline, deploy, then monitor and retrain. The baseline tells you whether the model adds value and catches bugs early.
