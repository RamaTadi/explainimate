There are two ways to deal with an action that might fail. **LBYL**, *look before you leap*: check first, then act. **EAFP**, *easier to ask forgiveness than permission*: just act inside `try`, and handle the exception if it fails.

Why care: "what does EAFP mean?" is a common Python question, and the answer shows you understand exceptions as normal control flow, not just crashes.

```python
config = {"host": "localhost"}

# LBYL: check, then act
if "port" in config:
    port = config["port"]
else:
    port = 8080

# EAFP: act, handle the failure
try:
    port = config["port"]
except KeyError:
    port = 8080
```

Both set `port` to 8080. The difference is the shape:
- **LBYL** asks a question first (`"port" in config`) and then reads the key: two lookups, and a separate check you must remember to keep in sync with the action.
- **EAFP** does the real work once. If the key is missing, the `KeyError` *is* the answer "no", and `except` handles it.

Python code usually prefers EAFP. It is short, the normal path reads straight through, and exceptions are cheap when failure is rare. (For this tiny case `config.get("port", 8080)` is simplest of all.)

**The stale check.** The strongest reason for EAFP shows up when the world can change between the check and the action. `os.path.exists(path)` asks whether a file is there:

```python
if os.path.exists(path):   # check: yes, it is there
    f = open(path)         # act: may still fail!
```

Between those two lines, another program can delete the file. The check said yes, yet `open` raises `FileNotFoundError`. With EAFP there is no gap, because the attempt itself is the check:

```python
try:
    f = open(path)
except FileNotFoundError:
    f = None
```

**When LBYL is fine.** When the check is cheap and clear and nothing else can change the data in between, or when the action is hard to undo and you want to stop before you start.

> "LBYL checks before acting; EAFP acts inside try and handles the exception. Python favours EAFP: it does the work once, and a check can go stale before the action, like a file deleted between `exists()` and `open()`."
