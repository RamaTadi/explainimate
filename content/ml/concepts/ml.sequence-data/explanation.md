**Sequence data** is a list of items where the **order carries meaning**. Change the order and you change the message.

Why care: text, speech, prices and sensor logs are all sequences, and "why can't a plain MLP handle sequences well?" is the question that introduces recurrent networks.

**Examples.** Words in a sentence. A stock's price each day. Readings from a heart monitor. The pages a user clicks, in order. In each case, item 5 only makes sense together with items 1 to 4.

**Order matters.** These two sentences use exactly the same words:

```text
dog bites man
man bites dog
```

**Attempt 1: a bag of words.** Count how often each word appears: dog 1, bites 1, man 1. That gives a fixed-size list of numbers, which a multilayer perceptron (MLP) can take. But both sentences produce the **identical** counts. The model receives the same input, so it must give the same answer, and it can never tell who bit whom. The order was thrown away.

**Attempt 2: one input slot per position.** Give the MLP a slot for word 1, word 2, word 3, and so on. Now order is kept, but two problems appear:

1. **Fixed length.** An MLP has a fixed number of inputs, but sentences have any length. You must pick a maximum, fill short sentences with blanks (**padding**) and cut long ones.
2. **Nothing shared across positions.** Each slot has its own weights. If the model learns that "not good" is negative when it appears at words 1 and 2, that knowledge does not help when "not good" appears at words 4 and 5. It must learn the same pattern again at every position, which needs far more data.

**What a sequence model needs instead:**

- Read the items **one at a time, in order**.
- Keep a **memory**: a running summary of what it has read so far.
- Use the **same weights at every step**, so any length works and a pattern learned in one place is recognised anywhere.

That is exactly what a **recurrent neural network** (RNN) does, which is the next concept.

> "In sequence data the order carries meaning. A bag of words loses order, and an MLP with one slot per position needs a fixed length and learns each position separately. Sequence models read step by step, keep a memory and share weights across positions."
