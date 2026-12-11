A **multilayer perceptron (MLP)** is a neural network made of neurons arranged in **layers**, where each layer feeds the next. It is the plain neural network that other kinds build on.

Why care: one neuron can only draw a straight-line boundary. Stacking neurons in layers is what lets a network learn curved, complicated patterns. "What is an MLP?" and "what do hidden layers do?" are standard first questions.

**The layers.**
- **Input layer**: just the features, for example a house's size, rooms and distance to the city. It computes nothing.
- **Hidden layers**: one or more columns of neurons in the middle. They are called hidden because their values are neither inputs nor the final answer.
- **Output layer**: the last neurons, which give the prediction, such as a price or a probability.

**Fully connected.** In an MLP every neuron receives **all** outputs of the layer before it. Each neuron has its own weights and bias, computes its weighted sum, and applies its activation function, exactly like the single neuron you already know. Such a layer is called **dense**.

**What hidden units do.** Each hidden neuron (also called a **hidden unit**) learns to respond to some combination of its inputs: a new **feature** the network invents for itself. In a house model, one unit might end up responding to "big and central". The next layer combines those features into more useful ones, and so on up to the output. Nobody designs these features: training sets the weights that create them.

**The forward pass.** Making a prediction is called the **forward pass**. Put the inputs in. Compute every neuron of the first hidden layer. Use those outputs to compute the next layer. Repeat until the output layer gives the answer. Each layer needs only the layer before it, so the computation flows strictly forward, from input to output.

**Size is a choice.** The number of hidden layers (the network's **depth**) and the number of neurons in each (its **width**) are chosen by the designer, not learned. More of either lets the network represent more complicated patterns, at the cost of more computation and a higher risk of overfitting.

> "An MLP is layers of fully connected neurons: input, one or more hidden layers, and an output layer. Hidden units learn intermediate features from the previous layer's outputs. The forward pass computes the layers in order, from inputs to the prediction."
