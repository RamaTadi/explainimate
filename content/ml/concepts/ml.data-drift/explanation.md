A trained model is a snapshot of the world at training time. When the world changes and the model does not, its accuracy slowly falls. This is called **drift**, and it comes in two kinds.

Why care: "what is model drift and how do you monitor it?" is a standard production-ML interview question, and drift is the most common reason a model that tested well goes bad months later.

**Data drift: the inputs change.** A shop trains a "will this customer buy?" model on customers mostly aged 35 to 55. A campaign then brings in many customers in their twenties. The model now sees mostly inputs it had few examples of, so its guesses there are weaker. Nothing in the model broke; the **distribution** of the inputs moved. A distribution is how often each value appears, drawn as a curve.

**Concept drift: the answer changes.** Now the inputs look the same as in training, but the right answer for them changes. A competitor launches a big discount, so customers who used to buy now don't. Or fraudsters learn which patterns get caught and switch to new ones. The rule from inputs to answers, which the model learned, is out of date.

Illustrative numbers: a model at 90% accuracy at launch may sit near 78% eight months later with no code change at all.

**How to monitor.**
1. **Inputs**: compare each feature's live distribution with its training distribution. This needs no labels, so it warns early, but it only catches data drift.
2. **Predictions**: watch the share of each predicted class. A sudden jump in "fraud" predictions is a signal.
3. **Performance**: compute accuracy or precision once the true answers, the **labels**, arrive. This catches both kinds of drift, but labels can take weeks.

**The fix** is to retrain on recent data, on a schedule or when a monitor fires, and to check the new model against the current one before switching.

> "Data drift is when the input distribution moves away from the training data; concept drift is when the relationship between inputs and the correct answer changes. Both silently cut accuracy. Monitor input and prediction distributions early, true performance once labels arrive, and retrain on recent data."
