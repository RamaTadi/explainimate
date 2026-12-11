**Transfer learning** means starting from a network that was already trained on a big task, instead of from random weights, and adapting it to your own task.

Why care: most real projects have only hundreds or thousands of labelled images, far too few to train a deep network from scratch. Transfer learning is the standard answer, and "what is it and when would you use it?" is a common question.

**Example.** You have 300 photos of plant leaves in 3 classes: healthy, rust and blight (illustrative). A convolutional neural network (CNN) trained from scratch on 300 photos would memorise them and overfit.

**The pretrained network.** Others have trained CNNs on huge general datasets, such as ImageNet: over a million labelled photos in 1,000 classes. Such a network has already learned a **feature hierarchy**. Its early layers detect edges, colours and textures, which are useful for almost any photo. Later layers detect more specific parts. Only the very last layer, the **head**, is tied to the original 1,000 classes.

**The recipe.**
1. **Replace the head.** Remove the 1,000-class layer and attach a new one with 3 outputs, one per leaf class. Its weights start random.
2. **Freeze** the pretrained layers: their weights are not updated during training.
3. **Train only the head** on your 300 photos. Few weights are learned, so it trains fast and overfits little.

**Fine-tuning.** With more data, go one step further: **unfreeze** the later layers and keep training them along with the head, using a **small learning rate**. Small steps adjust the pretrained features to your images without destroying them. Early layers are the last to unfreeze, because their general features transfer best.

**How much to fine-tune** (a rule of thumb):

- Little data, images like the original ones: train only the head.
- More data: fine-tune the later layers too.
- Very different images, such as medical scans, and plenty of data: fine-tune most or all layers.

Feed images the way the network saw them in pretraining, with the same size and scaling, and check every choice on a validation set.

> "Transfer learning reuses a network pretrained on a large dataset. Replace its head with one for your classes, freeze the pretrained layers and train the head; with more data, fine-tune the later layers with a small learning rate. Early layers hold general features, so they transfer well."
