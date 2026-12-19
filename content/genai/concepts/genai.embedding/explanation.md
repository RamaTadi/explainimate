An **embedding** is a list of numbers (a vector) that stands for a piece of text, such as a token, so that similar meanings get similar numbers.

Why care: "what is an embedding?" is one of the most common GenAI interview questions, and embeddings power the model itself, semantic search and RAG.

**The problem.** A model can only do maths on numbers. A tokenizer already gives each token an id, but an id is just a label. If "cat" is 3797, "car" is 5048 and "dog" is 6234, the numbers suggest car sits between cat and dog. That is meaningless.

Another option is **one-hot**: a vector with one slot per vocabulary token, all zeros except a 1 in that token's slot. With 50,000 tokens, every word becomes 50,000 numbers, and every pair of words is exactly as different as every other pair. "Cat" is no closer to "kitten" than to "car".

**The embedding idea.** Give each token a short list of numbers instead, stored as one row of an **embedding table**. The LLM turns each token id into its vector by looking up that row:

```text
token   id     embedding (2 numbers, illustrative)
cat     3797   [2.0, 7.5]
dog     6234   [3.2, 7.0]
car     5048   [7.5, 7.8]
```

Treat each vector as a point on a map. Cat and dog land close together; car lands far away.

**Where the numbers come from.** Nobody writes them by hand. They start random, and training nudges them, over and over, so the model predicts text better. Tokens used in similar ways end up with similar vectors. Meaning is learned from use.

**Real sizes.** Real embeddings have hundreds to a few thousand numbers, not two. You cannot draw that, and single numbers rarely mean anything a person could name. But the rule is the same: **similar meaning, nearby vectors**. Whole sentences, documents and even images can be embedded the same way, which is how search by meaning works.

> "An embedding is a learned vector that represents a token or piece of text. Similar meanings get nearby vectors, unlike ids or one-hot vectors, so the model and tools such as semantic search can compare meaning with simple vector maths."
