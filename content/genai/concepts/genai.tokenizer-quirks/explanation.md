Many strange LLM mistakes come from one fact: **the model reads token ids, not letters**.

Why care: "Why can an LLM miscount the letters in strawberry?" is a favourite fresher question, and the same cause explains spelling slips, sensitivity to spacing and shaky arithmetic.

**The strawberry problem.** You see ten letters and count three r's. The model never sees letters. Its tokenizer first cuts the word into tokens and replaces each with an id number (illustrative split):

```text
"strawberry"  ->  str | aw | berry  ->  [496, 675, 15717]
```

The letters are hidden inside each token. To count r's, the model must remember how each token is spelled and add up across tokens, something it was never directly trained to do. So it can answer "2".

**Spaces and capitals change tokens.** `"hello"`, `" hello"` (with a leading space), `"Hello"` and `"HELLO"` are usually different tokens, and the all-caps one may split into two pieces. The model has to learn from data that they mean the same word. That is why odd spacing or casing can change an answer.

**Numbers split unevenly.** A tokenizer may cut `1234 + 5678` into chunks like `123 | 4 | + | 567 | 8`. The ones, tens and hundreds columns no longer line up, which is one reason long arithmetic goes wrong.

**Fixes follow from the cause.**

- Ask the model to spell the word out first, one letter per line. Then each letter is its own token, and counting works much better.
- Better, let the model run code, which works on real characters:

```python
word = "strawberry"
print(word.count("r"))  # 3
```

The rule of thumb: if a task depends on individual characters or digits, do not trust the model to see them. Break the text into characters, or hand the task to a tool.

> "An LLM reads token ids, not characters. 'strawberry' arrives as a few multi-letter tokens, so letter counting, spelling and digit arithmetic are hard. Spelling it out or calling a code tool fixes it."
