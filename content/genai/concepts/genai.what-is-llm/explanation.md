A **large language model (LLM)** is a neural network trained on huge amounts of text to do one job: given the text so far, predict what comes next.

Why care: "What is an LLM, and why is it called large?" is the first question in most GenAI interviews. Every later idea, from prompts to RAG, builds on this picture.

**Text in, next word out.** Give the model the start of a sentence and it scores every possible next word, then one is picked:

```text
input:   "The cat sat on the"
output:  "mat"     (the most likely next word)
```

To write a whole answer, the model adds that word to the text and predicts again, one piece at a time. Strictly, it predicts **tokens**, small chunks of text that are often a word or part of one; later lessons cover them.

**Language model** means a model of how text goes on: which words tend to follow which, in what style, with what facts. A **neural network** is layers of simple units joined by learned numbers called **weights**; all the learned numbers together are the model's **parameters**.

**Why "large".** Two things are huge:
- **Parameters**: billions of them. A "7B" model has about 7 billion.
- **Training data**: books, websites and code, far more text than a person could read in many lifetimes.

During training, the model reads that text, guesses each next word, and nudges its parameters whenever it guesses wrong. Scale is what makes this simple task powerful: to predict the next word of a question, a recipe or a program well, the model has to capture grammar, facts and patterns of reasoning.

**Where its knowledge lives.** Everything it learned is stored in those parameters. It does not search a library of saved documents when it answers. After training the parameters are fixed, so:
- it knows nothing that happened after its training text was collected,
- chatting with it does not teach it anything permanent,
- its answers are plausible predictions, which can be fluent and still wrong.

> "An LLM is a neural network with billions of parameters, trained on a huge amount of text to predict the next token. It generates by repeating that prediction, and everything it knows is stored in its parameters, fixed after training."
