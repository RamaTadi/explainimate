There are three main ways a neural network can generate new images: **GANs**, **VAEs** and **diffusion models**. Each trades speed, quality and variety differently.

Why care: "GAN vs diffusion?" and "Why did diffusion win for images?" are common interview questions, and a good answer compares all three on the same few points.

**GAN (generative adversarial network).** A **generator** turns random noise into an image in one pass. A **discriminator** tries to tell real images from generated ones. They train against each other until the fakes fool the discriminator.
- Good: sharp images, very fast generation.
- Bad: training is a fragile balancing act that can fall apart. And **mode collapse**: the generator finds a few outputs that fool the discriminator and keeps making them, so variety is low.

**VAE (variational autoencoder).** An **encoder** squeezes an image into a small code, a point in a smooth "latent space". A **decoder** rebuilds the image from the code. To generate, pick a random code and decode it.
- Good: stable training, fast generation, a tidy space you can move around in.
- Bad: images tend to be **blurry**, because the decoder learns to average over the many images a code could mean.

**Diffusion.** Start from noise and remove predicted noise over many steps.
- Good: the highest quality, wide variety, stable training with a simple goal (predict the noise), and easy to steer with a text prompt at every step.
- Bad: **slow**, because each image needs tens of network passes.

**Why diffusion won for images.** Quality, variety, reliable training and text control mattered more than speed. And the speed problem was largely solved by combining the families: a VAE's encoder compresses the image, diffusion runs in that small compressed space, and the VAE's decoder turns the result back into pixels. This is called **latent diffusion**.

GANs are still used where one-pass speed matters, such as real-time image upscaling.

> GANs generate in one pass by fooling a discriminator: sharp and fast, but unstable with low variety. VAEs encode and decode: stable but blurry. Diffusion removes noise step by step: best quality, variety and text control, but slow, so it usually runs in a VAE's compressed space.
