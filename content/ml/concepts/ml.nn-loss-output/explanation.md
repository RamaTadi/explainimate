A neural network's last layer, its **head**, must match the question you ask it. The head has three parts: how many output units, which output activation, and which loss.

Why care: "Which output activation and loss for binary, multi-class and regression?" is a standard fresher question, and a mismatched head is a common silent bug.

**The body does not change.** The hidden layers end in raw scores, called **logits**: any real numbers. The output activation turns them into the kind of answer you need, and the loss measures how wrong that answer is.

**Four common heads.**

| Task | Output units | Activation | Loss |
|---|---|---|---|
| Regression (a price) | 1 | none | mean squared error |
| Binary (spam or not) | 1 | sigmoid | binary cross-entropy (log loss) |
| Multi-class (exactly one of K) | K | softmax | cross-entropy |
| Multi-label (any of K) | K | sigmoid on each | binary cross-entropy per label |

**Worked numbers**, with a raw score of 2.0:

- **Regression**: the prediction is 2.0 itself. Against a true value of 3.1, the squared error is 1.21.
- **Binary**: sigmoid(2.0) = 0.88, the probability of "yes". If the answer is yes, the loss is −log(0.88) = 0.13.
- **Multi-class**: scores [2.0, 1.0, 0.1] become softmax probabilities [0.66, 0.24, 0.10], which sum to 1. If class 1 is true, the loss is −log(0.66) = 0.42.
- **Multi-label**: scores [2.0, 1.0, −1.0] become [0.88, 0.73, 0.27], each its own yes/no probability, not summing to 1. With labels [yes, yes, no] the average binary loss is 0.25.

**Why these pairings?** Each activation produces the right kind of answer: any number, one probability, a share among competing classes, or independent probabilities. Each loss is the matching measure of wrongness, and these pairings give clean, well-behaved gradients.

**Common mistakes.**

- A sigmoid on a regression output caps predictions between 0 and 1.
- Softmax for multi-label makes labels compete: a photo cannot be 90% "dog" and 90% "outdoor".
- Applying softmax twice. Many libraries' cross-entropy losses expect raw scores and apply softmax inside.

> The head must match the task. Regression: one linear output with MSE. Binary: one sigmoid output with binary cross-entropy. Multi-class: K outputs with softmax and cross-entropy. Multi-label: K sigmoid outputs with binary cross-entropy each.
