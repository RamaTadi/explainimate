**Multi-class** classification picks exactly **one** answer from several classes. **Multi-label** classification can give **any number** of labels to the same example. The difference decides the model's output layer and loss.

Why care: "Multi-class vs multi-label?" and "Which output layer for each?" are common fresher questions, and mixing them up is a real bug.

**Examples.**
- Multi-class: which digit, 0 to 9, a picture shows. One answer.
- Multi-label: the tags on a photo, or the genres of a film. A photo of a dog on a beach at sunset is tagged dog, beach **and** sunset.

**Multi-class: softmax, one winner.** The model computes one score per class, and softmax turns them into probabilities that **sum to 1**. The classes compete for that total, and you predict the largest. The label is **one-hot**: a single 1, such as `[1, 0, 0, 0]`. The loss is cross-entropy.

**Multi-label: one sigmoid per label.** Each label gets its own score and its own sigmoid, independent of the others. Every label gets a probability between 0 and 1, with no shared total. Predict every label above a **threshold**, often 0.5. The label is **multi-hot**: a 1 for every true tag, such as `[1, 1, 1, 0]`. The loss is log loss for each label, averaged.

**Why softmax fails for tags.** Take scores for the beach photo:

```text
tag      score   softmax   sigmoid
dog       2.2     0.55      0.90
beach     1.6     0.30      0.83
sunset    0.9     0.15      0.71
cat      -2.0     0.01      0.12
```

Softmax must split 1 between the tags, so at most one can pass 0.5: it predicts only dog and loses beach and sunset. The sigmoids judge each tag on its own, so dog, beach and sunset all pass and cat does not.

**Rule of thumb.** Ask "can more than one label be true at once?" If no, use softmax with cross-entropy. If yes, use a sigmoid per label with log loss, and tune each label's threshold if mistakes on it cost differently.

> Multi-class has exactly one correct label, so use softmax with cross-entropy. Multi-label allows several at once, so use an independent sigmoid per label with binary log loss, and predict every label above its threshold.
