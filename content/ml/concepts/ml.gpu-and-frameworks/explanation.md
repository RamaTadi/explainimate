Deep learning runs on **GPUs** (graphics processing units) because a neural network is mostly one kind of work, multiplying big grids of numbers, and a GPU does thousands of those small calculations at the same time.

Why care: "why are GPUs used for deep learning?" and "what is a tensor?" are standard first-round questions, and the answer explains why training code looks the way it does.

**A layer is a matrix multiplication.** A dense layer computes `outputs = inputs × weights`. Each output number is one dot product: multiply pairs of numbers and add them up. Crucially, every output number can be computed **independently** of the others. A real network does millions of these multiply-adds per example.

**CPU vs GPU.** A CPU (central processing unit, the computer's main processor) has a few powerful cores, each built to run complicated, step-by-step programs quickly. A GPU has **thousands of simpler cores**, designed for graphics, where every pixel is computed the same way. That is exactly the shape of a matrix multiplication: the same simple operation on lots of independent numbers. So the GPU finishes the whole grid in a few big parallel waves, while the CPU works through it a few cells at a time. Weeks of CPU training can become hours on a GPU.

**Tensors.** A **tensor** is a grid of numbers with any number of dimensions: a single number (0 dimensions), a vector (1), a matrix (2), or more. A batch of colour images is a 4-dimensional tensor: images × height × width × colour channels. Frameworks store all data and weights as tensors so they can be shipped to the GPU in one piece.

**Frameworks and autograd.** Libraries such as PyTorch and TensorFlow give you tensors that live on the GPU, plus **autograd** (automatic differentiation): as you compute the forward pass, the framework records each operation, and one call (`loss.backward()` in PyTorch) works backward through that record to compute the gradient of the loss for every weight. You write only the forward computation; the framework handles the calculus and the parallel hardware.

> A neural network is mostly matrix multiplications: huge numbers of independent multiply-adds. A GPU has thousands of simple cores that do them in parallel, so it trains far faster than a CPU. Frameworks such as PyTorch store data as tensors, n-dimensional grids of numbers, on the GPU and compute gradients automatically with autograd.
