An **autoencoder** is a neural network trained to output a copy of its own input, through a narrow middle layer. Because the middle is too small to pass everything through, the network must learn a compact summary of the data.

Why care: autoencoders are used for compression, denoising and **anomaly detection** (for example flagging unusual transactions), and "autoencoder vs PCA?" is a common follow-up.

**The shape.** Picture 8 input numbers, then layers of 4, then **2**, then 4, then 8 outputs.

- The **encoder** (first half) squeezes the 8 inputs into 2 numbers, the **code**. The narrow layer is the **bottleneck**.
- The **decoder** (second half) rebuilds 8 numbers from the code: the **reconstruction**.

**Training needs no labels.** The target is the input itself. The loss is the **reconstruction error**, for example the mean squared difference between input and reconstruction. Backpropagation adjusts both halves to make it small. Since 2 numbers can't hold all 8 exactly, the network learns to keep whatever structure most of the data shares and drop the rest. This is unsupervised learning: no answer key, just the data.

**Using it.**

- **Compression and features**: the 2-number code is a compact description you can plot, cluster or feed into another model.
- **Denoising**: feed in a noisy input, ask for the clean one, and the network learns to remove noise.
- **Anomaly detection**: train on normal data only. A normal input is rebuilt well, error around 0.001. An input unlike anything seen in training is rebuilt badly, error around 0.14. A high error means "this doesn't look normal": flag it.

**Autoencoder vs PCA.** PCA (principal component analysis) finds the straight directions that keep the most variance. An autoencoder with no nonlinear activations and squared error learns the same subspace as PCA's top components. Add nonlinear activations and deeper layers, and it can capture **curved** structure that PCA misses. The price: it needs more data, training and tuning, and its code is harder to interpret.

> An autoencoder is trained to reconstruct its input through a narrow bottleneck: the encoder compresses to a short code, the decoder rebuilds it, and the loss is reconstruction error. Uses: compression, denoising and anomaly detection via high reconstruction error. A linear one matches PCA; nonlinear ones capture curved structure.
