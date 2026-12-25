A **seq2seq** (sequence-to-sequence) model turns one sequence into another, such as an English sentence into French. Its classic RNN design has one weak spot, and fixing it led to **attention**.

Why care: "Why was attention introduced?" is a standard question, and the answer is the bridge from RNNs to transformers.

**Example.** "the black cat sat down" → "le chat noir s'est assis". The lengths can differ, and the order can change: "black cat" becomes "chat noir".

**The design: two RNNs.**

1. The **encoder**, an RNN such as an LSTM, reads the input one word at a time. Each step updates its hidden state, its running memory of the sentence.
2. Its final hidden state becomes the **context vector** c: the whole sentence squeezed into one fixed-size list of numbers.
3. The **decoder**, a second RNN, starts from c and writes the output one word at a time, feeding back each word it wrote to choose the next.

**The bottleneck.** Five words or fifty, everything must fit in the same small vector. On long sentences, detail gets lost, the earliest words most of all, and translation quality drops as sentences grow longer.

**Attention.** Keep all the encoder's hidden states, not just the last one. Before writing each output word, the decoder:

1. Scores every encoder state for how relevant it is right now.
2. Turns the scores into weights that sum to 1, using **softmax** (a function that turns any list of scores into positive weights summing to 1).
3. Mixes the encoder states with those weights. That mix is this step's own context.

```text
writing "noir":  the 0.08  black 0.62  cat 0.13  sat 0.09  down 0.08
writing "chat":  the 0.07  black 0.10  cat 0.67  sat 0.08  down 0.07
```

(Illustrative weights.) Nobody labels which word aligns with which; the weights are learned from translation examples alone. Each output word looks directly at the input words it needs, so long inputs keep their detail, and the word-order swap is easy.

**The hand-off.** Transformers keep attention and drop the RNN entirely, so every word can attend to every other word in parallel. That story continues in the GenAI track.

> "A seq2seq RNN squeezes the whole input into one fixed-size vector, a bottleneck that loses information on long sequences. Attention lets the decoder look back at every encoder state with learned weights at each output step, which led to transformers."
