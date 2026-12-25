A **confusion matrix** is a small table that counts a classifier's predictions by two questions: what was the example really, and what did the model say? For a yes/no problem it has four cells.

Why care: accuracy tells you how often a model is wrong, not *how*. A missed fraud and a false alarm cost very different things, and the confusion matrix counts them separately.

Pick the class you are looking for and call it **positive** (fraud, sick, spam). The other class is **negative**. Then every prediction lands in one cell:

| | model says fraud | model says legit |
|---|---|---|
| **really fraud** | TP: true positive (caught) | FN: false negative (missed) |
| **really legit** | FP: false positive (false alarm) | TN: true negative |

**Reading the names.** The second word is what the model *said* (positive or negative). The first word is whether that was *right* (true or false). So a false positive is "said fraud, was wrong": a false alarm. A false negative is "said legit, was wrong": fraud that got through.

**Example.** A fraud model checks 10 transactions; 3 are really fraud. It flags 4: two real frauds and two honest ones. It misses the third fraud. So TP = 2, FP = 2, FN = 1, TN = 5. The four cells always add up to the total, 10.

**Everything else is built from these four counts.** The correct predictions sit on the diagonal, so accuracy = (TP + TN) ÷ total = 7 ÷ 10 = 70%. Precision and recall, next, use the cells off the diagonal too.

**Rule of thumb.** Always say which class is "positive" and how the table is laid out. Tools differ: Python's popular scikit-learn library puts the negative class first, as `[[TN, FP], [FN, TP]]`.

> A confusion matrix counts predictions by actual versus predicted class: TP (caught), FN (missed), FP (false alarm) and TN. It shows which kind of error the model makes, and every classification metric, from accuracy to precision and recall, is computed from those four counts.
