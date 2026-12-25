There are two ways to build a classifier. A **discriminative** model learns **the boundary between the classes**. A **generative** model learns **what each class looks like**, then asks which class most likely produced a new point.

Why care: "generative vs discriminative? give an example of each" is a common interview question, and the idea reaches all the way to today's generative AI.

**Example.** Emails with two features, labelled spam or not spam.

```text
discriminative (logistic regression):
  learns P(spam | features)                 -> draws a line between the groups
generative (naive Bayes):
  learns P(features | spam), P(features | not spam), and P(spam)
                                            -> models each group's cloud
```

`P(A | B)` reads "the probability of A given B".

**Discriminative.** The model only cares where one class ends and the other begins. Logistic regression fits a boundary and outputs the probability of each class for a point. It never describes what a typical spam email looks like. Other examples: support vector machines, decision trees, most neural-network classifiers.

**Generative.** The model describes each class's cloud of points: where it sits and how it spreads, plus how common each class is. To classify a new email, it compares how likely each cloud is to produce that email, weighted by each class's frequency, and combines them with **Bayes' rule** to get P(class | features). Naive Bayes is the classic example.

**Only the generative model can generate.** Because it has a full description of each class, you can draw new, realistic-looking points from it. A discriminative model has only a boundary, so it has nothing to draw from. Generative AI models, which produce text or images, apply the same idea at a much larger scale.

**Trade-offs.**
- **Discriminative** models are usually more accurate for pure classification when you have plenty of labelled data, because they spend all their effort on the boundary.
- **Generative** models often do well with little data, can cope with missing features and can create samples. But if their picture of each class is wrong, such as naive Bayes assuming features are independent, accuracy suffers.

> "A discriminative model like logistic regression learns P(class | features), the boundary itself. A generative model like naive Bayes learns P(features | class) and P(class), classifies with Bayes' rule, and can sample new data. Discriminative usually wins on accuracy with lots of data."
