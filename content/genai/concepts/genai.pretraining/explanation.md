**Pretraining** is the first and biggest stage of training a large language model (LLM): the model reads huge amounts of real text and learns to predict the next token, a word or piece of a word, again and again.

Why care: "What is pretraining?" and "How does the model learn from a wrong prediction?" are common first questions. Pretraining is where an LLM gets almost all its knowledge.

**The text is its own answer key.** Take one sentence: "The cat sat on the mat." It already holds five training examples:

```text
input                    label (the true next token)
The                   →  cat
The cat               →  sat
The cat sat           →  on
The cat sat on        →  the
The cat sat on the    →  mat
```

Nobody wrote these labels; they come from the text itself. This is called **self-supervised** learning, and it is why the model can learn from trillions of tokens without human labelling.

**Learning from one wrong guess.** Give the model "The cat sat on the". It outputs a probability for every token in its vocabulary (illustrative numbers):

```text
floor 0.53   mat 0.32   sofa 0.12   moon 0.03
```

The true next token is "mat", which got only 0.32. The **loss**, a number that measures how wrong the model was, is `−log(0.32) ≈ 1.13`. The lower the probability of the true token, the bigger the loss.

**Nudging the weights.** Backpropagation works out how much each weight contributed to that loss. Gradient descent then moves every weight a tiny step in the direction that lowers it. Next time, "mat" might get 0.59 and the loss falls to about 0.53.

**Repeat at enormous scale.** The same loop runs over trillions of tokens. To predict well across all that text, the model has to pick up grammar, facts, reasoning patterns and code. The result is a **base model**. It is good at continuing text, but it does not yet follow instructions; later stages teach that.

> Pretraining trains an LLM to predict the next token of huge amounts of real text. Each position is a free, self-supervised example: the loss is −log of the probability given to the true token, and backpropagation plus gradient descent nudge the weights to lower it.
