**QLoRA (quantized LoRA)** is LoRA with one change: the frozen base model is stored in **4-bit** instead of 16-bit. The small LoRA matrices still train in 16-bit. It lets you fine-tune a large model on a single modest GPU.

Why care: "LoRA vs QLoRA?" and "What is stored in 4-bit and what is trained?" are common fine-tuning questions.

**The problem LoRA leaves.** LoRA trains only two thin matrices, B and A, beside each frozen weight matrix W. But W still has to sit in GPU memory. For a 7-billion-parameter (7B) model at 16-bit (2 bytes per weight) that is about 14 GB, before any training.

**The fix.** Quantize W: round every frozen weight to a 4-bit value, half a byte. The same 7B base now takes about 3.5 GB.

```python
params = 7e9
print(params * 2 / 1e9)    # 14.0  GB: LoRA's frozen base, 16-bit
print(params * 0.5 / 1e9)  # 3.5   GB: QLoRA's frozen base, 4-bit
```

**What happens in each layer.**
- **Forward pass:** the layer unpacks (**dequantizes**) its 4-bit W back to 16-bit numbers, only for this multiplication, then computes `W·x + B·A·x`. The unpacked copy is thrown away.
- **Backward pass:** the **gradients** (the signals saying how to change each weight) flow back through the unpacked W to reach B and A. W itself never changes, so it needs no gradients and no optimizer state.

So: **4-bit = the frozen base. 16-bit and trained = only the LoRA matrices.**

**Why quality holds up.** Rounding the base to 4-bit adds a small error. The adapters train at full precision on top of the rounded model, so they learn around that error. In practice results are usually close to 16-bit LoRA.

**The cost.** Unpacking every layer on every step makes each training step slower. You trade time for memory.

Memory for a 7B fine-tune, before activations (illustrative): full fine-tuning about 112 GB, LoRA about 15 GB, QLoRA under 5 GB.

> QLoRA stores the frozen base weights in 4-bit and trains 16-bit LoRA adapters on top. Each layer dequantizes its weights on the fly for the multiplication, gradients flow through them to the adapters only, and a 7B base shrinks from about 14 GB to 3.5 GB.
