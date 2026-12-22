A **multimodal model** works with more than one kind of data: text, images, audio, sometimes video. Each kind of data is called a **modality**.

Why care: "What is a multimodal model?" is a common fresher question, and almost every modern assistant that reads screenshots or listens to your voice is one.

**A small example.** You send a photo of a pasta dish and ask "Is this vegetarian?". The model answers "Yes, it looks like tomato, basil and cheese, with no meat visible." To do that, it has to read the photo and the question **together**.

**The problem.** A large language model (LLM) only reads one thing: a sequence of vectors, one per text token. A photo is a grid of pixels and a voice clip is a sound wave, so neither fits as it is.

**The mechanism.**
- **One encoder per modality.** An **encoder** is a neural network that turns its input into vectors. An image encoder turns the photo into a handful of vectors; an audio encoder does the same for sound; text goes through the usual tokenizer and embedding table.
- **One shared space.** A small extra layer reshapes the image and audio vectors to the same size as the text token vectors. The encoders are trained on millions of matched pairs, such as photos with their captions, so matching things land close together: a photo of a dog ends up near the words "a dog".
- **One sequence.** The model reads image vectors and text tokens side by side in one sequence. Attention lets each word of the question look at the image vectors, so the answer can use what is in the photo.

**What comes out.** Most multimodal LLMs output text. Producing images or speech needs an extra generator, such as a diffusion model for images or a text-to-speech model for voice.

**Voice assistants** work in one of two ways. A pipeline turns speech into text, sends it to an LLM, and turns the reply back into speech. A natively multimodal model takes the audio in directly, which can keep tone of voice and cut delay.

> A multimodal model takes several kinds of data. Each modality has an encoder that turns it into vectors in the same space as text tokens; the LLM reads them as one sequence and answers using all of them together.
