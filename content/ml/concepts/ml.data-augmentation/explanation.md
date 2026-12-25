**Data augmentation** creates extra training examples by applying small, random changes to the ones you have, changes that keep the label true. Flip a photo of a cat and it is still a cat.

Why care: it is one of the cheapest ways to fight **overfitting** (memorizing the training data instead of learning the pattern), especially when labelled data is scarce. Interviewers also like to ask which augmentations are unsafe.

**A small example.** You have one labelled photo: *cat*. From it you can make many:

- flip it left to right;
- crop a random part and resize it;
- rotate it by a few degrees;
- shift its brightness or colours.

Every copy keeps the label *cat*. In training, a fresh random version is made each time the photo is used, so over many **epochs** (full passes through the data) the model rarely sees exactly the same pixels twice.

**Why it works.** With few examples, a model can latch onto accidents of the data: maybe every cat photo happened to have the tail on the right. Augmentation shows the same cat with the tail on the left, partly cropped, darker, tilted. The only thing that stays constant is the cat itself, so that is what the model learns. In effect you have a bigger, more varied dataset, and you are telling the model which changes should *not* change its answer.

**The rule: only label-preserving changes.** What is safe depends on the task:

- Digits: rotating a 6 by 180 degrees makes a 9, while the label still says 6. Small rotations are fine; flips and big rotations are not.
- Text: deleting the word "not" from "not good" flips the sentiment.
- Medical images: a left-right flip may swap which side an organ is on.

Ask: would a human still give the same label?

**Apply it to training data only.** Validation and test data stay untouched, so they still measure performance on real, unmodified inputs.

> Data augmentation makes new training examples by applying random, label-preserving changes such as flips, crops, small rotations and colour shifts. The model sees many variations, so it learns the object instead of memorizing pixels, which reduces overfitting. Only use changes that keep the label true, and only on training data.
