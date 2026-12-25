When a model's weights do not fit in one GPU's memory, you **split the model across several GPUs** that work together on every request. There are two basic ways to cut it.

Why care: "How do you serve a 70B model?" and "Tensor vs pipeline parallelism?" are standard senior serving questions.

**The problem.** Weights need parameters × bytes per parameter.

```python
print(70e9 * 2 / 1e9)   # 140.0 GB for a 70B model at 16-bit
```

A large GPU holds about 80 GB (an illustrative size), so the model cannot load on one card, before even counting the KV cache.

**Pipeline parallelism: split by layers.** A transformer is a stack of layers. Give GPU 1 layers 1–40 and GPU 2 layers 41–80. A token's **activations** (the numbers one layer hands to the next) are computed on GPU 1, sent once to GPU 2, and finished there.
- Communication is small: one hand-off per stage, so it works even between separate servers.
- With one request, the GPUs take turns, so one is always idle. It needs many requests in flight, like an assembly line, to keep every stage busy. It does not make a single request faster.

**Tensor parallelism: split every layer.** Cut each layer's weight matrices into slices: GPU 1 holds the left half of every matrix, GPU 2 the right half. Both work on the same token at the same moment, each computing part of the result, then they **combine** their partial results before the next layer.
- Every GPU works on every token, so each token is faster.
- The combine step happens after every layer, many times per token, so it needs very fast links between GPUs. It is used among GPUs inside one server.

**In practice.** Tensor parallelism inside a server, pipeline parallelism across servers if one server is not enough. And before splitting at all, check whether a smaller format fits: **quantization** (storing weights in fewer bits) puts 70B at 4-bit near 35 GB.

> A model too big for one GPU is split. Pipeline parallelism gives each GPU a block of layers and passes activations along, cheap on communication but needing many requests to stay busy. Tensor parallelism splits every layer's matrices so GPUs share each token, faster per token but needing fast links.
