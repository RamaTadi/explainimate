A voice assistant is usually a chain of three models: **speech-to-text** turns your voice into text, a large language model (LLM) writes the answer, and **text-to-speech** reads the answer aloud.

Why care: "How does a voice assistant use an LLM?" is a common question, and the follow-up is almost always about **latency**, the delay before the user hears a reply.

**Speech-to-text** (also called automatic speech recognition) first turns the sound wave into a **spectrogram**: a picture of how loud each pitch is at each moment. A transformer model reads that picture and writes the matching text tokens, the same way a translator writes a sentence in another language.

**Text-to-speech** goes the other way. A model reads the text and predicts the sound features of each word in a chosen voice, with natural rhythm and stress. A final step turns those features into a sound wave you can play.

**The latency problem.** Run the stages one after another, each waiting for the previous one to finish completely, and their delays add up:

```python
# seconds of silence before the user hears anything (illustrative numbers)
one_after_another = {"wait for end of speech": 0.5, "speech-to-text": 0.5,
                     "LLM writes whole reply": 2.5, "text-to-speech whole reply": 1.0}
streaming = {"wait for end of speech": 0.5, "speech-to-text (mostly done already)": 0.1,
             "LLM writes first sentence": 0.6, "text-to-speech first sentence": 0.3}
print(sum(one_after_another.values()))  # 4.5
print(round(sum(streaming.values()), 1))  # 1.5
```

Several seconds of silence feels broken in a conversation.

**The fix: stream every stage.** Transcribe while the user is still talking. Let the LLM stream its tokens. Start speaking the **first sentence** as soon as it is written, while the rest is still being generated. The total work is the same; the user simply hears something much sooner.

**Other levers.**
- Tune the detector that decides the user has finished speaking: too slow adds delay, too quick cuts people off.
- Let the user interrupt, and stop playback at once.
- Use smaller, faster models where quality allows.
- Use a **speech-to-speech** model that takes audio in and gives audio out directly. It skips the hand-offs and can hear tone of voice.

> A voice assistant chains speech-to-text, an LLM and text-to-speech. Done one after another, their delays add up to seconds of silence, so each stage streams and the first sentence is spoken while the rest is still being written.
