**Cross-attention** is attention between two different sequences: the tokens being written look at the tokens of the input. It is how an encoder-decoder model keeps checking the source sentence while it writes.

Why care: "What is cross-attention and how does it differ from self-attention?" is a common follow-up to encoder-decoder questions.

**Self-attention vs cross-attention.** Attention has three roles. A **query** is what a token is looking for, a **key** is what a token offers to be matched on, and a **value** is the information it hands over. In self-attention all three come from the same sequence. In cross-attention the **query comes from the decoder** (the output being written) and the **keys and values come from the encoder** (the input that was read).

**A translation step.** The encoder has read "le chat noir" and produced one vector per word. The decoder has written "the" and must write the next word. Its query is compared with the key of each French word, and softmax turns the scores into weights.

```python
import math
scores = {"le": 0.2, "chat": 0.6, "noir": 2.5}   # query · key (illustrative)
e = {w: math.exp(s) for w, s in scores.items()}
print({w: round(v / sum(e.values()), 2) for w, v in e.items()})
# {'le': 0.08, 'chat': 0.12, 'noir': 0.8}
```

The decoder receives a blend of the values that is 80% "noir", and writes "black". At the next step the query changes, the weight moves to "chat", and it writes "cat". The model learns these alignments on its own from translated pairs.

**Where it sits.** Each decoder block has three steps: masked self-attention over the output so far, then cross-attention to the encoder, then the feed-forward network. The encoder's vectors are computed **once** and reused at every output step. No causal mask is needed in cross-attention, because the whole source is already known. The output can also be longer or shorter than the input.

**Beyond translation.** Cross-attention is the general way to let one kind of data look at another: a summariser looking at a document, or an image generator looking at the text prompt.

> Cross-attention takes queries from one sequence and keys and values from another. In an encoder-decoder, each output token queries the encoder's vectors for the input, softmaxes the scores and blends their values, so it can focus on the source words it is translating.
