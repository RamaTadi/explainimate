A recurrent neural network (RNN) reads a sentence one word at a time and keeps everything it has read in one memory vector. That design has **two limits**, and transformers were built to remove both.

Why care: "Why did transformers replace RNNs and LSTMs?" is one of the most common GenAI interview questions.

**Example.** Fill the blank:

```text
the keys to the old shed by the lake ___      → "are" (keys is plural)
```

The right word depends on "keys", eight words back. The nearest noun, "lake", is singular and points the wrong way.

**Limit 1: one fading memory.** The RNN's memory, its **hidden state**, is a fixed-size list of numbers. At every word it is rewritten from the new word and the old state. So older words are squeezed into the same small space again and again, and their trace fades. By "lake", little of "keys" is left (in the lesson, about 5%, an illustrative figure). The model can easily guess "is". Gated RNNs such as the LSTM (long short-term memory) slow the fading but do not remove it: everything still has to pass through one vector.

**Limit 2: strictly one step after another.** To compute the state at word 9 you need the state at word 8, which needs word 7, and so on. Training cannot work on all the words of a sentence at once. Graphics processors (GPUs), which do thousands of calculations in parallel, sit mostly idle, so training on huge amounts of text is slow.

**The partial fix.** Seq2seq attention let the decoder look back at every encoder state, which fixed most of the fading for translation. But the encoder was still an RNN, so reading stayed sequential.

**The transformer's answer.** Drop the recurrence entirely. Every word keeps its own vector, and **attention** lets any word look directly at any other word, one hop, whatever the distance. Every position is computed at the same time, so training uses parallel hardware fully.

**The price.** Comparing every word with every other word costs work that grows with the square of the length. That is why long inputs are expensive for transformers.

> "RNNs squeeze the whole history into one hidden state that is rewritten each step, so distant words fade, and they must process tokens one after another, so they cannot parallelise. Transformers keep every token available through attention and process all positions at once."
