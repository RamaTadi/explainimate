**Rotary position embedding (RoPE)** tells attention where tokens are by **rotating** each query and key vector by an angle that grows with the token's position.

Why care: it explains how LLMs handle position and why long context is hard.

**The problem with adding positions.** Adding a position vector marks *absolute* positions: "cat sat" at positions 2 and 3 looks different from "cat sat" at positions 50 and 51. But for language, what usually matters is **how far apart** two words are, not where they sit.

**The rotation trick.** Split each query and key into pairs of numbers and draw each pair as an arrow on a plane. In every attention layer, before scoring:

- the query of the token at position m is rotated by m × θ (theta, a fixed angle step);
- the key of the token at position n is rotated by n × θ.

A dot product between two arrows depends on their lengths and on the **angle between them**. After rotation that angle is the original angle plus (m − n) × θ. The absolute positions cancel; only the **distance m − n** remains.

**Example** (illustrative): θ = 20°, a query at position 3 and a key at position 2 score 0.92. Move both to positions 51 and 50: each arrow has turned much further, but the angle between them is the same, so the score is still 0.92.

**Many speeds.** A real query has many pairs, and each pair rotates at its own speed. Fast pairs make small distances stand out, like the word just before; slow pairs turn so little per position that they can still tell apart very large distances. Only queries and keys are rotated; values are not.

**Why long context is hard.** A model trained on texts up to, say, 4,000 tokens has only ever seen the angles those distances produce. At 20,000 tokens the slow pairs reach angles it never met in training, and its attention scores become unreliable. Common fixes **rescale positions** so long inputs map back into the familiar range of angles, then a short fine-tune on long texts.

> "RoPE rotates query and key vectors by an angle proportional to their position. The rotated dot product depends only on the angle between them, so attention sees relative distance. Beyond the trained length the angles are unfamiliar, so long-context models rescale positions and fine-tune."
