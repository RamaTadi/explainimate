**Tokenization** turns text into a list of numbers, because a neural network can only compute with numbers.

Why care: "What is tokenization and why is it needed?" is a standard fresher question It is the first step of every LLM (large language model) request.

**Two steps.** A program called the **tokenizer** does the work:
1. **Split** the text into tokens, the chunks the model reads, using its fixed **vocabulary**: the list of every token it knows.
2. **Look up** each token's **token id**: its row number in that vocabulary.

A toy version in Python, with an illustrative five-entry vocabulary (real ones have tens of thousands of entries):

```python
vocab = {"Feed": 9984, " the": 262, " cat": 3797, " and": 290, " dog": 3290}
tokens = ["Feed", " the", " cat", " and", " the", " dog"]
ids = [vocab[t] for t in tokens]
print(ids)   # [9984, 262, 3797, 290, 262, 3290]
```

The model receives only `[9984, 262, 3797, 290, 262, 3290]`. Note that `" the"` appears twice and gets **the same id both times**: an id names a vocabulary entry, not a position in the sentence.

**And back again.** The model's output is also an id: the id of the next token. **Decoding** runs the lookup in reverse, id to token, and joins the pieces into readable text:

```python
back = {i: t for t, i in vocab.items()}
print("".join(back[i] for i in ids))   # Feed the cat and the dog
```

**One model, one tokenizer.** The vocabulary and its splitting rules are built before the model is trained, then frozen. The model learns what each id means during training, so a model and its tokenizer are a matched pair. Feed a model ids from a different tokenizer and id 262 might mean something else entirely. It is also why the same text can have different token counts on different models.

**What an id is not.** The number carries no meaning: 262 is not "close to" 290. It just labels a vocabulary row. The model attaches a learned list of numbers to each id, which later lessons cover.

> "Tokenization converts text into numbers: the tokenizer splits text into tokens from a fixed vocabulary and maps each to its id. The model reads and writes ids, decoding maps them back to text, and each model must use the tokenizer it was trained with."
