**AdaBoost** (adaptive boosting) builds a strong classifier out of many weak ones. It trains them one after another, and after each one it makes the points that model got wrong **count more**, so the next model concentrates on them.

Why care: "how does AdaBoost reweight samples?" and "what is a decision stump?" are common interview questions.

**The weak model.** AdaBoost usually uses a **decision stump**: a decision tree with a single split, one question such as "is x < 3.5?". On its own a stump is only a little better than guessing.

**One round.**
1. Every training point has a **weight**. At the start they are all equal: 0.1 each for 10 points.
2. Train the stump with the smallest **weighted error**: the total weight of the points it gets wrong.
3. Give the stump a say: α = ½ ln((1 − error) / error). A stump with error 0.2 gets α ≈ 0.69; a coin-flip stump with error 0.5 gets 0.
4. **Reweight.** Multiply each misclassified point's weight by e^α and each correct point's weight by e^−α, then rescale so they sum to 1.

**Example.** Ten points on a line, labelled `+ + + − − − − + + −`.

```text
stump 1: x < 3.5 -> +   error 0.20  α 0.69   misses points 8, 9
         weights of 8 and 9: 0.10 -> 0.25 each
stump 2: x > 7.5 -> +   error 0.25  α 0.55   misses 1, 2, 3, 10
stump 3: x < 9.5 -> +   error 0.17  α 0.80   misses 4 to 7
```

Each stump misses at least two points. Stump 2 exists because points 8 and 9 became heavy.

**The final vote.** To predict, every stump votes +1 or −1, the votes are multiplied by their α and added, and the sign of the sum is the answer. For points 1 to 3, stumps 1 and 3 say `+` and stump 2 says `−`, and the sum is about +0.95, so `+`. The weighted vote of the three stumps gets **all ten points right**.

**The catch.** AdaBoost keeps raising the weight of whatever it gets wrong, so a mislabelled point can grow huge and drag later stumps towards it. It is sensitive to noisy labels.

> "AdaBoost trains stumps in sequence. After each one, misclassified points get more weight so the next stump focuses on them, and each stump gets a say α based on its weighted error. The prediction is the α-weighted vote."
