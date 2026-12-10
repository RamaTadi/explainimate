Gradient descent steps against the gradient of the loss. The three variants differ in **how many training examples each step looks at** to compute that gradient.

Why care: "batch vs SGD vs mini-batch?" is a standard question, and the answer explains why models train in mini-batches.

**The same rule, three data diets.** Take 48 training examples and a model with two weights, `w` and `b`. An **epoch** is one full pass through all 48.

| variant | examples per step | steps per epoch | path to the bottom |
|---|---|---|---|
| **batch** | all 48 | 1 | smooth |
| **stochastic** (SGD) | 1, picked at random | 48 | jittery |
| **mini-batch** | 8, picked at random | 6 | in between |

**Batch gradient descent** averages the gradient over every example. Each step points exactly downhill, so the path is smooth. But one step costs a pass over the whole dataset, and with millions of examples that is slow, and may not fit in memory.

**Stochastic gradient descent** (SGD; stochastic means "random") uses one random example per step. One example only roughly agrees with the whole dataset about which way is downhill, so each step is a **noisy** guess and the path zig-zags. In return, steps are very cheap: 48 of them in the time batch takes one. Near the bottom it keeps bouncing, which is why a shrinking learning rate helps.

**Mini-batch gradient descent** averages over a small random group, commonly 32 to 512 examples. Averaging cancels much of the noise, so the path is fairly smooth, and you still get many steps per epoch.

**Why mini-batch wins in practice.** A GPU (graphics processing unit, the chip most models train on) handles a batch of examples in parallel, almost as fast as one. So mini-batches use the hardware well, cut the noise, and fit in memory. It is the default for neural networks, and people often just call it "SGD".

> Batch gradient descent uses all the data per step: exact, smooth, slow. SGD uses one example: cheap and noisy. Mini-batch uses a small random batch: much less noise, many steps per epoch and efficient on GPUs, so it is the default.
