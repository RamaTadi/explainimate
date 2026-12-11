The **training loop** is the repeated cycle that trains a neural network: take a few examples, see how wrong the model is, work out the gradients, nudge the weights, and go again.

Why care: "Epoch vs batch vs iteration?" is a classic fresher question, and the loop is where most training bugs live.

**Three words.**

- A **batch** is the small group of examples used for one update, for example 32.
- An **iteration** (or step) is one update: one batch through the four stages below.
- An **epoch** is one full pass over the whole training set.

So iterations per epoch = examples ÷ batch size. With 1,000 examples and a batch size of 100, one epoch is 10 iterations, and 5 epochs are **50** iterations.

**One iteration, four stages.**

1. **Forward pass**: run the batch through the network to get predictions.
2. **Loss**: measure how wrong those predictions are, averaged over the batch.
3. **Backward pass**: backpropagation computes the gradient of the loss for every weight.
4. **Update**: the optimizer moves each weight a small step against its gradient.

In outline (pseudocode, not a specific library):

```text
for epoch in range(5):
    shuffle(training_data)
    for batch in split(training_data, size=100):
        predictions = model(batch.inputs)            # forward
        loss = loss_fn(predictions, batch.targets)   # loss
        gradients = backprop(loss)                   # backward
        update(model.weights, gradients)             # update
    check_validation_loss(model)
```

**Why shuffle each epoch?** So the batches differ every pass. A fixed order would give the same, possibly biased, sequence of updates each time.

**When to stop.** After each epoch, measure the loss on a validation set, data the model does not train on. Training loss keeps falling; when validation loss stops improving, the model has started to overfit, so you stop and keep the best weights.

> An iteration is one weight update from one batch: forward pass, loss, backward pass, update. An epoch is one full pass over the training data, which takes examples ÷ batch size iterations. The data is shuffled each epoch and validation loss decides when to stop.
