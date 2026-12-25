A **neural network** is layers of simple units connected by **weights**: numbers that decide what the network outputs. An LLM (large language model) is a neural network with billions of them.

Why care: "What is a parameter?" and "How does the model learn?" are fresher questions, and every later GenAI idea (training, fine-tuning, model size) builds on this picture.

**Weights are the knobs.** Each unit takes its inputs, multiplies each by a weight, adds them up and passes the result on. Change the weights and the output changes. All the learnable numbers in a model are called its **parameters**.

**Learning is predict, measure, nudge.** A tiny network with 6 weights (illustrative numbers):

```text
input (1.0, 0.5)  ->  prediction 0.37     correct answer: 1.0
loss (squared error) = (0.37 - 1.0)^2 = 0.40
after one small nudge of all 6 weights:  prediction 0.48, loss 0.27
after 10 nudges:                          prediction 0.99
```

1. A **forward pass** turns the input into a prediction.
2. A **loss** measures how wrong it was.
3. **Backpropagation** works out, for every weight, which direction would lower the loss.
4. **Gradient descent** moves every weight a small step that way.

Repeat over many examples and the predictions improve. Nobody sets the weights by hand; the data does.

**Scaling up to an LLM.** An LLM uses exactly this loop, with two differences: the task is "predict the next piece of text", and there are billions of weights instead of 6. A "7B model" means about **7 billion parameters**. Everything the model learned about language and facts is stored in those numbers, not in a database of documents.

**Training versus use.** Training changes the weights. Using the model, called **inference**, only runs forward passes with the weights **frozen**. So chatting with an LLM does not teach it anything permanent.

> "A weight is a learned number on a connection; all of them are the model's parameters. The network learns by predicting, measuring the error with a loss, and nudging every weight to reduce it. An LLM is the same loop with billions of weights, frozen at inference."
