**Multi-head attention** runs several attention computations, called **heads**, side by side over the same tokens. Each head can learn to follow a different kind of relationship between words.

Why care: "Why use multiple attention heads?" is a standard follow-up after "What is attention?".

**The problem with one head.** One head gives each token one set of weights that adds up to 1, so one blended result. But a word usually needs several things at once. In "the cat sat as it was tired", the word "it" needs to know **what it refers to** ("cat") and **what is said about it** ("was tired"). With a single softmax, those needs compete for the same weight, and the result is a blur of both.

**Several heads, several relations.** Give the layer, say, three heads. Each has its own learned query, key and value matrices, so each computes its own grid of weights. After training, one head might link pronouns to the nouns they refer to, another might look at the previous word, and a third might link verbs to their subjects (an illustrative split; nobody assigns these roles, the heads find useful ones during training, and some end up redundant).

**How it is wired.**

1. Each head works on a **smaller slice**. With 12-number token vectors and 3 heads, each head's queries, keys and values have 4 numbers (illustrative sizes).
2. Every head runs ordinary attention: softmax(QKᵀ/√d)V, with d = 4.
3. The three 4-number outputs are **concatenated** (placed end to end) into one 12-number vector per token.
4. One more learned matrix, the **output projection**, mixes them so information from all heads combines.

**What it costs.** Because each head is narrower, three heads of 4 numbers do about the same amount of arithmetic as one head of 12. You get several separate attention patterns for roughly the price of one, and all heads run in parallel.

> "Multi-head attention runs several attention heads in parallel, each with its own query, key and value weights on a smaller slice of the vector, so each can attend to a different relation. Their outputs are concatenated and projected back, at about the cost of one full-width head."
