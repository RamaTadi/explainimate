**Prompt tuning** and **adapters** are two cheap fine-tuning methods besides LoRA. Each freezes the base model and trains a tiny new part; they differ in *where* that part goes.

Why care: "Adapters vs LoRA?" and "Prefix tuning vs prompt tuning?" are common senior follow-ups once you have explained LoRA.

**Prompt tuning: learn the input.** A model turns each input token into an **embedding**, a list of numbers. Prompt tuning puts a few extra embeddings in front of the real ones, for example 20 of them. These **soft prompt vectors** are not words; they are numbers learned by gradient descent so that the frozen model does the task well. Only they train:

```python
vectors, size = 20, 4096
print(vectors * size)   # 81920 trainable numbers for the whole task
```

It is extremely small, but it can steer the model only from the input side, so it tends to be weaker than LoRA, especially on smaller models.

**Prefix tuning: learn an input for every layer.** Instead of only at the start, prefix tuning adds trainable vectors at **every block** of the transformer, where attention can read them. More reach, still tiny.

**Adapters: add a small layer.** An **adapter** is a tiny layer inserted into each transformer block. It shrinks the block's output (for example from 4096 numbers to 64), applies a nonlinear function, expands it back to 4096 and adds the result to the original output. Only the adapters train.

**The key difference from LoRA.** LoRA's update `B·A` is plain matrix multiplication, so after training it can be added into the original weights: no extra work when answering. An adapter has a nonlinear step in the middle, so it cannot be folded into the existing weights. It stays as an extra layer, and every answer pays a little extra time. Soft prompts and prefixes cost a little too: they take up positions the model must process.

**In practice.** LoRA is the usual default because it is cheap to train and free at answer time. All three let one frozen base model serve many tasks by swapping small files.

> Prompt tuning learns a few soft vectors placed before the input; prefix tuning adds them at every layer. Adapters insert a tiny shrink-and-expand layer into each block. All freeze the base, but adapters cannot be merged away like LoRA, so they add a little cost per answer.
