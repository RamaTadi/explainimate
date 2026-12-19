A model with a large **context window** (the most tokens it can read at once) can take a whole report in one call. That is useful, but a bigger window does not mean the model uses every part of it equally well.

Why care: "Is a bigger context window always better?" is a favourite interview question, and the honest answer is no.

**Lost in the middle.** To test long inputs, people hide one fact, say "the door code is 7341", at different depths of a long document and then ask for it. This is called a **needle-in-a-haystack** test. A common result:
- Facts near the **start** are found reliably.
- Facts near the **end**, right before the question, are found reliably.
- Facts in the **middle** are missed more often.

Plot the chance of a correct answer against the fact's position and you get a U shape. That dip is called **lost in the middle**. How deep it is varies by model and task, so measure it rather than assume it.

**Long inputs have other costs too.**
- **Money**: you pay for every input token, on every call.
- **Time**: the model must read the whole input before it can start the reply, so long prompts answer later.
- **Distraction**: text that is irrelevant but similar can lead the model to use the wrong passage.

**What to do instead of pasting everything.**
- **Send only what matters.** Pick the few relevant passages (for example by searching your documents first) instead of the whole library.
- **Put key content at the edges.** Place the instructions and the most important facts at the start, and repeat the question at the end.
- **Test at your real lengths.** Hide known facts in your own long inputs and check the answers, instead of trusting the advertised window size.

> A bigger window lets the model read more, not use it all equally well. Facts in the middle of a long input are missed more often than facts at the start or end, and long inputs cost more, run slower and distract. Send only relevant text and put key facts at the edges.
