**ROUGE** and **BLEU** are **overlap metrics**: they score a generated text by counting the words it shares with a **reference**, an answer written by a person. More shared words means a higher score, from 0 to 1.

Why care: they are the classic automatic scores for summaries and translation, and interviewers like to ask why they fall short for LLMs.

**The smallest example.** Reference: "the cat sat on the mat" (6 words).

```text
output                              shared words   ROUGE-1
the cat sat on a mat                5 of 6         0.83
a kitten was sitting on the rug     2 of 6         0.33
the mat sat on the cat              6 of 6         1.00
```

The first output is close and scores well. The second means the same thing but scores low. The third uses exactly the reference's words, so it scores a perfect 1.00, yet its meaning is wrong.

**How they count.**

- **ROUGE** asks: how much of the reference does the output cover? It divides shared words by the number of reference words. ROUGE-1 counts single words; ROUGE-2 counts two-word sequences such as "the cat". It is the usual score for **summaries**.
- **BLEU** asks the opposite: how much of the output appears in the reference? It checks sequences of one to four words and lowers the score when the output is too short, so a two-word answer cannot cheat. It is the usual score for **translation**.

Counting word sequences helps a little with word order, but not much: "the mat sat on the cat" still shares 4 of the 5 two-word sequences, a ROUGE-2 of 0.80.

**Why they fall short for LLMs.** They compare **surface words, not meaning**:

- **Paraphrases** and synonyms ("kitten", "rug") score low though they are right.
- Swapped words or an added "not" keep a high score though the meaning changed.
- They need a reference answer, and open-ended chat rarely has one correct answer.

**When they are still useful.** They are cheap, fast and repeatable. Use them where wording is fairly fixed, such as translation or extracting sentences, or to watch a trend across versions. For open-ended answers, add scores that compare meaning, human raters or an LLM judge.

> "ROUGE and BLEU count words and short word sequences shared with a reference: ROUGE measures how much of the reference is covered, BLEU how much of the output matches. They ignore meaning, so paraphrases score low and wrong reorderings score high."
