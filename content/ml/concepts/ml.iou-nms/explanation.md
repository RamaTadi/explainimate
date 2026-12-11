**Object detection** finds objects in an image and draws a **bounding box** (a rectangle) around each, with a class label and a confidence score. Two tools sit at its core: **IoU** to measure how good a box is, and **NMS** to remove duplicate boxes.

Why care: "what is IoU?" and "what does non-max suppression do?" come up in every computer vision interview.

**IoU, intersection over union.** Compare a predicted box with the true box:

- **Intersection**: the area where the two boxes overlap.
- **Union**: the area covered by either box. Add the two areas and subtract the overlap once, because it was counted twice.
- **IoU = intersection / union**, from 0 (no overlap) to 1 (a perfect match).

Two 6 × 6 boxes, one shifted by 1 unit right and 1 down:

```text
intersection = 5 x 5 = 25
union        = 36 + 36 - 25 = 47
IoU          = 25 / 47 = 0.53
```

A common rule counts a prediction as correct when its IoU with a true box is **at least 0.5**. Detection metrics are built on that rule.

**The duplicate problem.** A detector proposes many candidate boxes, so one cat often gets several boxes that nearly overlap, each with its own score: 0.95, 0.88, 0.70. We want exactly one.

**Non-max suppression (NMS)** keeps the best box and suppresses its near-copies:

1. Sort all boxes by score.
2. **Keep** the highest-scoring box.
3. **Remove** every remaining box whose IoU with it is above a threshold, say 0.5: it is probably the same object.
4. Repeat with the highest box still left, until none remain.

A box on a second cat barely overlaps the first cat's box, so it survives and gets kept in its own turn. NMS is usually run separately for each class.

**The threshold is a trade-off.** Too low, and two real objects that overlap, such as people in a crowd, get merged into one box. Too high, and duplicates survive.

> "IoU is the overlap area divided by the union area of two boxes, from 0 to 1; a detection usually counts at IoU ≥ 0.5. Non-max suppression sorts boxes by score, keeps the best, removes boxes overlapping it above an IoU threshold, and repeats, leaving one box per object."
