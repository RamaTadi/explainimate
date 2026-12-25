**Pickling** turns a Python object into a stream of bytes so you can save it to a file or send it over a network. **Unpickling** reads those bytes back and rebuilds the object.

Why care: it is the quickest way to save a Python object exactly as it is, and "why is unpickling untrusted data dangerous?" is a favourite follow-up question.

**Serialization** is the general word for turning an object into something storable; JSON is one way, pickle is Python's own.

```python
import pickle

scores = {"ada": [90, 85], "tags": {"py", "sql"}}

data = pickle.dumps(scores)      # object -> bytes
print(type(data))                # <class 'bytes'>

back = pickle.loads(data)        # bytes -> object
print(back == scores)            # True
print(back is scores)            # False: a new object
print(type(back["tags"]))        # <class 'set'>
```

**How it works.** `pickle.dumps` walks the object and everything it points to: the dict, the list inside it, the set. It writes them out one after another as a flat run of bytes, a recipe for rebuilding them. `pickle.loads` follows that recipe and builds fresh objects with the same values and types. To use a file, open it in binary mode: `pickle.dump(scores, f)` with `"wb"`, and `pickle.load(f)` with `"rb"`.

**Pickle vs JSON.** JSON is text that any language can read, but it only holds dicts, lists, strings, numbers, booleans and null: `json.dumps(scores)` fails because of the set. Pickle keeps Python types: sets, tuples and objects of your own classes. The price is that only Python can read a pickle.

**The danger.** A pickle is not just data, it is instructions. While loading, those instructions can tell Python to call any function, for example one that runs a command on your computer. A file crafted by an attacker therefore runs the attacker's code the moment you call `pickle.load`. You cannot make it safe by inspecting the result afterwards, because the harm happens during loading.

**Rule of thumb.** Use pickle only for data you created yourself, such as a cache on your own machine. For anything from users, the internet or another team, use JSON.

> "Pickling serializes almost any Python object to bytes and unpickling rebuilds an equal, new object. It is Python-only, and loading a pickle can execute arbitrary code, so never unpickle untrusted data; use JSON for that."
