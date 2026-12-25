Labels are expensive: someone has to mark each email as spam or each scan as healthy. Unlabelled data is cheap and plentiful. Two families of methods use it.

Why care: "how do you learn when you only have a few labels?" is a common senior interview question, and self-supervised learning is how large modern models are trained.

**Semi-supervised learning** trains on a few labelled examples plus many unlabelled ones. It rests on one assumption: **points that are close together usually share a label**.

```text
labelled:   2 points (one A, one B)
unlabelled: 24 points in two clear clusters
spread labels to close neighbours, wave by wave
result:     all 26 points labelled, A cluster and B cluster
```

Two common ways to do it:
- **Label propagation**: each labelled point passes its label to its nearest unlabelled neighbours, which pass it on in turn.
- **Pseudo-labels**: a model trained on the labelled set guesses labels for unlabelled points it is confident about, and is retrained on them.

The risk: if the classes overlap, wrong guesses spread too. Always check the result on a labelled validation set (data held back for checking).

**Self-supervised learning** goes further: it needs no human labels at all. It **makes the label from the data itself**. Hide part of the input and train the model to predict the hidden part:

```text
input:  "the cat ___ on the mat"
label:  "sat"   (taken from the original sentence)
```

Because the answer comes free with the data, every sentence, image or recording becomes a training example. That is why it **scales**: the training set can be as big as all the raw data you have.

The model is not trained to fill in blanks for its own sake. To fill them well, it must learn general patterns, such as which words go together. This first stage is called **pretraining**. Then the pretrained model is **fine-tuned**: trained a little more on a small labelled set for the real task, such as spam detection.

> "Semi-supervised learning uses a few labels plus many unlabelled points, spreading labels to similar points. Self-supervised learning creates labels from the data itself, like predicting a masked word, so it pretrains on huge unlabelled data; then you fine-tune with few labels."
