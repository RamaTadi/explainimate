**Prompt versioning** means treating every prompt like code: each change gets a new version number, the old versions are kept, and you always know which version produced which answer.

Why care: "Why version prompts?" A one-word edit to a prompt can change every answer the app gives. Without versions you cannot tell what changed, compare old and new, or undo it.

**The rules.**

1. **Every change is a new version.** v1, v2, v3 are never edited after release. Store them outside the app code, as files in git or in a prompt registry (a small database of prompts and their versions).
2. **Pin the model too.** The thing you test is the pair *prompt version + model*. Many providers offer an alias such as `chat-model-latest` that silently moves to a newer model; your outputs can change with no change on your side. Pin a dated **snapshot** instead, such as `chat-model-2026-06`.
3. **Test before release.** Run each new version on the eval set (a fixed list of test questions with good answers) and compare scores with the current one.
4. **Log the version** with every request, so a bad answer can be traced to the prompt and model that produced it.
5. **Production points at one version.** The app reads "which version is live" from configuration.

```python
PROMPTS = {
    "v2": {"model": "chat-model-2026-06", "text": "Answer briefly. Reply in JSON."},
    "v3": {"model": "chat-model-2026-06", "text": "Answer in one line."},
}
live = "v3"            # released; JSON parse errors jump
live = "v2"            # rollback: one config change, no code deploy
print(PROMPTS[live]["text"])   # Answer briefly. Reply in JSON.
```

**Why it pays off: rollback.** Say v3 scores well on the eval set, but in production it drops the "Reply in JSON" instruction and the app's parser starts failing. Because v2 still exists unchanged, the fix is to flip the live pointer back: seconds, not a rushed code change.

**Good practice.** Release a new version to a small share of traffic first and watch the metrics, then roll out fully. Keep a short note of why each version changed.

> Version every prompt like code: immutable versions stored outside the app, each pinned to a dated model snapshot, tested on an eval set and logged with every request. Production points at one version, so a bad release is rolled back by flipping that pointer.
