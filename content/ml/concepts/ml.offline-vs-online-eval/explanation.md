**Offline evaluation** scores a model on saved historical data, before any user sees it. An **online experiment** puts the model in front of real users, usually as an A/B test, and measures what it actually changes. The two can disagree.

Why care: "your new model has a better offline score; how do you decide to ship it?" is a favourite interview question. The answer "ship it" is the weak one.

**An example** (illustrative numbers). A shop's new recommendation model beats the old one offline: its **AUC**, a score of how well it ranks items people clicked above items they ignored (1.0 is perfect, 0.5 is random), rises from 0.80 to 0.84. In a two-week A/B test, the new model's group buys **less**: 30 purchases per 1,000 visits against 32.

**Why a better offline score can lose online.**
1. **The metric is a proxy.** AUC rewards predicting clicks. The business wants purchases. A model can get better at finding catchy, clicked-but-not-bought items.
2. **The data came from the old model.** Historical logs only show how people reacted to what the old model chose to show. Items it never showed have no clicks, so the offline test cannot judge a model that shows different items.
3. **Live conditions differ.** The new model may be slower, its features may be computed differently in production, or the data may have moved since the test set was saved.

**How to decide.**
- Use offline metrics as a **filter**: cheap, fast, safe. They reject clearly worse models and shortlist candidates.
- Use the **online A/B test as the judge**. Choose its main metric before starting, tied to the business goal, for example purchases per visit.
- Add **guardrail metrics**: numbers that must not get worse, such as page load time or complaints.
- Ship only if the main metric improves by more than chance and no guardrail breaks.

An experienced engineer also asks why offline and online disagree, because the answer usually reveals a wrong offline metric or a data problem worth fixing.

> "Offline metrics are computed on past data and are only a proxy; the logged data also reflects the old model's choices and live conditions differ. So I use offline metrics to shortlist, then an A/B test on the business metric with guardrails decides what ships."
