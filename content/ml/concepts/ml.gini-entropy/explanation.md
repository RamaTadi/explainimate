A decision tree chooses each question by asking: **which split leaves the groups least mixed?** It measures "mixed" with an **impurity** score: 0 when every example in a group has the same class, highest when classes are evenly mixed.

Why care: "how does a tree pick a split?" and "Gini or entropy?" are standard interview questions, and the answer is a short calculation you can do by hand.

**Gini impurity.** For a group, take the fraction of each class, square it, add the squares, and subtract from 1:

```text
Gini = 1 − p(spam)² − p(not spam)²
5 spam, 5 not:  1 − 0.5² − 0.5²  = 0.50   (fully mixed)
4 spam, 1 not:  1 − 0.8² − 0.2²  = 0.32
5 spam, 0 not:  1 − 1²           = 0      (pure)
```

In plain words, Gini is the chance that two examples picked at random from the group (each put back after picking) have different classes.

**Scoring a split.** Ten emails, 5 spam and 5 not (Gini 0.50). Three candidate questions (illustrative):
- "contains *free*?" → 4/1 and 1/4. Both children 0.32, so 0.32 after the split.
- "sent at night?" → 3/3 and 2/2. Still 0.50: the question tells us nothing.
- "has a link?" → 5/3 and 0/2. Children 0.47 and 0, **weighted by size**: 0.8 × 0.47 + 0.2 × 0 = 0.375.

**Information gain** is the parent's impurity minus the weighted impurity after the split: 0.18, 0 and 0.125. The tree takes the biggest gain, "contains *free*?". The size weighting matters: a tiny pure group does not make up for a big mixed one.

**Entropy** is another impurity score, from information theory: −Σ p·log₂(p), measured in bits. It is 1 bit for a 50/50 group and 0 for a pure one. With entropy the gains are 0.28, 0 and 0.24: the same winner. The two measures almost always agree; Gini is slightly cheaper because it needs no logarithm, so many libraries use it by default.

**Then repeat.** The tree splits each child the same way, greedily choosing the best question at each node, until groups are pure or a limit such as maximum depth stops it.

> "At each node the tree tries every candidate split and picks the one with the highest information gain: parent impurity minus the size-weighted impurity of the children. Impurity is Gini, 1 − Σp², or entropy; both are zero for a pure node and usually pick the same split."
