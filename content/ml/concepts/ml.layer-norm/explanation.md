**Layer normalization** (layer norm) rescales each example's activations, across that example's own features, to mean 0 and spread 1. **Batch normalization** does the same per feature, across the examples in a mini-batch. Same formula, different direction.

Why care: "batch norm vs layer norm?" is a common question, and the answer explains why transformers and recurrent networks use layer norm.

**Picture the activations as a grid.** Rows are the examples in a batch, columns are the features (neurons) of one layer.

| | f1 | f2 | f3 | f4 |
|---|---|---|---|---|
| example A | 1 | 3 | 5 | 7 |
| example B | 2 | 2 | 8 | 8 |

- **Batch norm goes down each column.** For feature f1 it takes the mean and standard deviation (spread) of f1 over all examples in the batch, then rescales that column.
- **Layer norm goes along each row.** For example A it takes the mean (4) and spread (≈ 2.24) of A's own four values, giving `−1.34, −0.45, 0.45, 1.34`.

Both then apply a learned scale γ (gamma) and shift β (beta) per feature, just as in batch norm.

**Why the direction matters.** Batch norm's numbers depend on which other examples share the batch. So it needs a reasonably large batch, and at inference it must switch to running averages saved during training. Layer norm uses only the example itself, so:

- it behaves **identically in training and inference**, with no running averages;
- it works with a **batch size of 1**;
- it suits **sequences of different lengths**, where a "column" across the batch may not even line up, as in recurrent networks and transformers.

**Rule of thumb.** Batch norm is the usual choice in convolutional networks for images, trained with decent batch sizes. Layer norm is the default in recurrent networks and transformers, and whenever batches are small or examples vary in length.

> Batch norm normalizes each feature across the examples in a batch; layer norm normalizes each example across its own features. Layer norm needs no batch statistics, so it works the same at training and inference, with batch size 1 and variable-length sequences, which is why transformers use it.
