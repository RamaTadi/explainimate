To run a large language model, every one of its weights has to sit in **GPU memory** (the fast memory on the graphics card), because every new token reads all of them. Memory, not speed, is usually the first wall you hit.

Why care: "How much memory does a 7B model need?" is a standard first serving question, and the answer has three parts.

**1. Weights.** Memory = parameters × bytes per parameter. A 16-bit number takes 2 bytes.

```python
params = 7e9
print(params * 2 / 1e9)    # 14.0  GB at 16-bit
print(params * 1 / 1e9)    # 7.0   GB at 8-bit
print(params * 0.5 / 1e9)  # 3.5   GB at 4-bit
```

Storing weights in fewer bits is called quantization; it trades a little quality for a lot of memory.

**2. The KV cache.** While generating, the model keeps each past token's **keys and values** (numbers that attention computes once per token and reuses for every later token) in every layer. For a typical 7B shape, 32 layers and width 4,096 at 16-bit, that is:

```python
kv_per_token = 2 * 32 * 4096 * 2   # K and V, 32 layers, 4,096 numbers, 2 bytes
print(kv_per_token * 4096 / 1e9)   # 2.147...  GB for one 4,096-token chat
```

The cache grows with **tokens per chat × chats running at once**.

**3. Activations.** The temporary numbers for the step being computed right now. During inference they are small and freed as soon as the step ends.

**Putting it together** on a 24 GB GPU (an illustrative size): 14 GB of weights plus about 1 GB of working space leaves room for about four long chats. The fifth does not fit. So the weights decide whether a model loads at all, and the KV cache decides how many users one GPU can serve.

**Training is far bigger.** Besides the weights, training stores a gradient for every weight and the optimizer's running averages, roughly 16 bytes per parameter: about 112 GB for 7B. That is why fine-tuning reaches for tricks like LoRA, which trains only a small add-on.

> A model needs parameters × bytes per parameter for its weights, so 7B at 16-bit is about 14 GB, plus a KV cache that grows with tokens and concurrent chats, plus small activations. Training needs several times more for gradients and optimizer state.
