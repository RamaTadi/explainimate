An **embedding** turns a word (or a product, song or user) into a short list of learned numbers, a vector, so that similar things get similar vectors.

Why care: embeddings are how neural networks read text and how recommenders find similar items. "What is an embedding?" and "embeddings vs one-hot?" are common interview openers.

**The naive way: one-hot.** Give every word in the vocabulary its own slot. A word's vector is all zeros except a 1 in its slot:

```text
cat = [1, 0, 0, 0, ...]   dog = [0, 1, 0, 0, ...]   car = [0, 0, 1, 0, ...]
```

Two problems. With 50,000 words, every vector has 50,000 numbers, all but one zero. And every pair of words is exactly the same distance apart, so the model sees "cat" as no closer to "dog" than to "car".

**The embedding way.** Keep an **embedding table**: one row of numbers per word, for example 300 numbers. To embed a word, look up its row. The table is just the weights of a layer, trained along with the rest of the model.

During training, words that appear in similar contexts ("the ___ chased the ball") get pushed toward similar vectors. Afterwards, if you draw the vectors as points (illustrative, 2 numbers each):

```text
distance(cat, dog) = 1.1      distance(cat, car) = 5.8
```

Related words form neighbourhoods: animals together, vehicles together. A model that learned something about "cat" can reuse it for "dog".

**Directions carry meaning.** The arrow from "man" to "woman" points in a "female version of" direction. Start the same arrow at "king" and you land next to "queen":

```text
king − man + woman ≈ queen
```

In real embeddings this holds only roughly, but it shows that the space is organized by meaning.

**Not only words.** Products, songs, movies and users get embeddings the same way. Nearest neighbours in that space power search, "similar items" and recommendations.

> "An embedding maps each word or item to a short, dense, learned vector from a trained lookup table, so similar things land close together. One-hot vectors are huge, mostly zeros, and treat every pair as equally different."
