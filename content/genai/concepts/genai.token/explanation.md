A **token** is the unit of text an LLM (large language model) reads and writes: a chunk of text, often a word, sometimes only part of one.

Why care: "What is a token?" and "Is a token a word?" are among the most common fresher questions. Context limits, prices and speed are all measured in tokens.

**Text is chopped into chunks.** Before the model sees anything, the text is cut into pieces from a fixed list the model knows, called its **vocabulary**. One possible split (illustrative; every model splits a little differently):

```text
"Tokenization isn't hard!"
-> Token | ization | ␣isn | 't | ␣hard | !      (6 tokens)
```

`␣` marks a space. Notice four things:
- A **common word** like "hard" is one token, and the space in front of it is part of that token.
- A **rarer, longer word** like "Tokenization" is split into pieces the vocabulary does contain.
- **Punctuation** and parts of contractions, like `!` and `'t`, are often tokens of their own.
- 24 characters became 6 tokens.

**Why chunks, not letters or words?**
- **Letters** would work for any text, but sequences would be very long, and the model handles one token per step.
- **Whole words** would make sequences short, but no fixed list can hold every word, name, typo and new term.
- **Pieces** get both: common words stay whole, and anything else is spelled from smaller pieces, so no text is ever impossible to write.

**A rule of thumb.** In English, one token is about **4 characters**, or about three quarters of a word. So 100 tokens is roughly 75 words. Other languages, code and unusual strings often need more tokens for the same meaning.

**Why it matters.** The model never sees letters directly, only tokens. So limits on how much text it can read, the price of a request, and how long a reply takes are all counted in tokens, not words. It also explains odd failures, such as miscounting the letters in a word.

> "A token is the unit of text an LLM processes: a chunk from a fixed vocabulary, often a common word with its leading space, but sometimes part of a word or a punctuation mark. In English a token is roughly three quarters of a word."
