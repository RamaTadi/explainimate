An **LSTM** (long short-term memory) is a recurrent network with a protected memory track, so it can remember information across many time steps.

Why care: plain RNNs (recurrent neural networks) forget early words because the learning signal fades as it travels back through time. "How does an LSTM fix vanishing gradients?" and "LSTM vs GRU?" are standard interview questions.

**Example.** "The cat, which chased the mice all day, **was** tired." To choose "was" over "were", the network must remember "singular subject" across seven words.

**The moving parts.** Besides its output h, it keeps a **cell state** c: a memory conveyor that runs straight through every step. Each step edits it only a little, using **gates**. A gate is a tiny layer that reads the previous output h and the current word x and outputs numbers between 0 (block) and 1 (let through).

1. **Forget gate**: multiplies the old memory. Near 1 keeps it; near 0 erases it.
2. **Input gate** and **new info**: "new info" proposes content to store; the input gate says how much of it to add.
3. **Output gate**: decides how much of the memory to reveal as this step's output h.

```text
c_new = forget × c_old + input × new_info
h_new = output × squash(c_new)
```

At "cat" the LSTM writes "singular" onto the conveyor. The forget gate stays near 1 for the next words, so it survives. At "was", the output gate reveals it.

**Why gradients survive.** Going backwards along the cell state, the signal is only multiplied by forget gates and passed through additions. There is no repeated squashing. With forget gates near 1, it barely shrinks: 0.95 over 20 steps leaves 0.36, against about 0.000001 for a plain RNN that shrinks by half each step (illustrative numbers).

**GRU** (gated recurrent unit) is a slimmer version. It has no separate cell state and only two gates: an **update gate** that blends the old state with new content, and a **reset gate** that decides how much of the past to use when computing that content. It has fewer parameters and trains faster; accuracy is usually similar.

> "An LSTM adds a cell state edited by forget, input and output gates. Since the cell state is updated by multiplying by the forget gate and adding new content, information and gradients flow across many steps. A GRU does the same with two gates and fewer parameters."
