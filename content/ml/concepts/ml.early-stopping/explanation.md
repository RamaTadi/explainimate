**Early stopping** means ending training at the moment the model stops getting better on data it is not trained on, instead of running for a fixed, long time.

Why care: it is one of the simplest and most widely used defences against overfitting, especially for neural networks and boosted trees, and "what is early stopping?" is a common interview question.

**Two curves.** Training runs in **epochs**: one epoch is one full pass over the training data. After each epoch, measure the loss twice:
- **training loss**, on the data the model learns from;
- **validation loss**, on a **validation set**: data held back from training and used only to check progress.

**What happens (illustrative numbers).**

```text
epoch:            0     5    10    15    20    25
training loss:  0.93  0.50  0.28  0.18  0.13  0.10   keeps falling
validation:     1.07  0.59  0.38  0.33  0.38  0.49   best at 15
```

At first both fall: the model is learning the real pattern. After epoch 15 the training loss keeps falling, but validation loss turns **up**. The model has started fitting noise in the training data, which is overfitting.

**The rule.** After every epoch, if validation loss is the best so far, save a copy of the weights (a **checkpoint**). If it has not improved for a set number of epochs, called the **patience** (here 5), stop. Then **restore the best checkpoint**, epoch 15, not the last one, epoch 20.

Patience exists because validation loss is noisy: one bad epoch does not mean the model is getting worse.

**Why it counts as regularization.** Fewer training steps give the weights less time to grow and bend around noise, so stopping early keeps the model simpler, much like a weight penalty does. It also saves compute.

**One caution.** The validation set chose the stopping point, so its score is now slightly optimistic. Report final performance on a separate **test set**.

> Early stopping monitors validation loss during training, saves the best weights, and stops when validation loss hasn't improved for a patience window, then restores the best checkpoint. It halts training where the model begins to overfit, acting as cheap regularization.
