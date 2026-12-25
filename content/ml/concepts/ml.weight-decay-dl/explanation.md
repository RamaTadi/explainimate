Deep networks have millions of weights, so they overfit easily. Two cheap, standard fixes are **weight decay**, which acts on the weights, and **data augmentation**, which acts on the data.

Why care: "how do you reduce overfitting in a neural net?" is a very common question. A strong answer names these two alongside dropout and early stopping, and says what each one does.

**Weight decay: shrink every weight a little at every update.** The update rule becomes:

```
w ← w − lr · gradient − lr · λ · w
  = (1 − lr · λ) · w − lr · gradient
```

Here `lr` is the learning rate and `λ` (lambda) is the decay strength, a hyperparameter such as 0.0001. Each step multiplies every weight by slightly less than 1, then the gradient pushes it. A weight the data keeps pushing stays large. A weight that only helped fit a few noisy examples gets no steady push, so it **decays toward zero**. The result is a simpler function that generalizes better.

With plain gradient descent this is exactly L2 regularization: adding `λ/2 · w²` to the loss gives the same update. With the Adam optimizer the two differ, so frameworks apply the decay directly to the weights, outside the gradient (the "AdamW" variant). Either way, the intuition is the same: steadily pull weights toward zero.

**Data augmentation: train on varied copies.** Each time an image is used, randomly flip it, crop it, shift it or change its brightness. The label stays the same: a flipped cat is still a cat. The network sees many versions of every example, so it cannot memorize exact pixels and must learn what stays the same. Use only changes that keep the label true, and apply them to training data only.

**Combine them.** A typical recipe for a deep net is augmentation plus weight decay plus dropout, with early stopping on a validation set. Weight decay limits how complex the function can get; augmentation effectively enlarges the dataset.

> Weight decay multiplies every weight by slightly less than 1 each update, so only weights the data keeps supporting stay large: L2 regularization for deep nets. Data augmentation trains on label-preserving variations of each example. Both reduce overfitting and are combined with dropout and early stopping.
