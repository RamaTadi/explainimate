**Attention** is how a language model lets each word look at the other words around it and pull in the ones that matter. It is the core idea inside every transformer, the design behind today's LLMs.

Why care: "What is attention, in simple words?" is a standard opening question.

**The problem.** An embedding gives every word one fixed vector, a list of numbers. The word "it" gets the same vector in every sentence. But its meaning depends on the other words:

```text
the cat sat on the mat as it was tired   → "it" = the cat
the cat sat on the mat as it was soft    → "it" = the mat
```

**How attention fixes it.** For one word, say "it":

1. **Score** every word in the text for how relevant it is to "it" right now.
2. Turn the scores into **weights** that are positive and add up to 1 (100%). The function that does this is called softmax.
3. Build a new vector for "it": the **weighted mix** of all the words' vectors.

With illustrative numbers, in the "tired" sentence "it" gives 58% of its attention to "cat", 13% to "tired", 8% to "mat" and small amounts to the rest. Its new vector is therefore mostly the "cat" vector. Change one word to "soft" and the weights shift: now "mat" gets 58%, so "it" ends up meaning the mat.

**Who decides the weights?** Nobody writes them by hand. The scores come from the model's parameters, numbers learned in training from huge amounts of text, just like the weights of any neural network layer. The model learns that pronouns should look at the nouns they refer to, that adjectives should look at their nouns, and many other patterns.

**Every word does it.** Not only "it": every word in the text runs the same step at the same time, so each one leaves with a vector that reflects its context. Any word can look at any other word directly, however far apart they are.

> "Attention lets each token build a new representation as a weighted average of all the tokens' vectors, with weights that score how relevant each one is. So 'it' can take its meaning from 'cat' or 'mat' depending on the sentence."
