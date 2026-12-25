The stars that **collect** arguments in a definition **spread** them in a call. `*` fans a list out into separate positional arguments; `**` fans a dict out into keyword arguments.

Why care: "what does `f(*lst)` do?" and "what is a bare `*` in a signature?" are common follow-ups to the `*args` question, and spreading is how you pass stored data into a function.

```python
def book(name, nights, room):
    return f"{name}: {nights} nights, {room}"

args = ["Ada", 3, "twin"]
book(*args)              # same as book("Ada", 3, "twin")

opts = {"nights": 3, "room": "twin"}
book("Ada", **opts)      # same as book("Ada", nights=3, room="twin")
```

**How it works.** Before the call happens, Python replaces `*args` with the list's items, one argument each, in order. It replaces `**opts` with one `key=value` argument per dict entry. Then the call is filled exactly as if you had typed those arguments by hand, so the usual checks still apply: `book(*["Ada", 3])` fails with "missing 1 required positional argument: 'room'", and a dict key that matches no parameter raises "unexpected keyword argument".

You have probably used this already: `print(*[1, 2, 3])` prints `1 2 3`, because print receives three separate values instead of one list.

**Keyword-only parameters: the bare `*`.** In a definition, a lone `*` with no name means "no more positional arguments after this point". Every parameter to its right can only be passed **by name**:

```python
def connect(host, *, timeout=10, retries=3):
    ...

connect("db", timeout=5)   # fine
connect("db", 5)           # TypeError: connect() takes 1 positional argument but 2 were given
```

**Why force keywords?** `connect("db", 5, 2)` would make the reader guess which number is which, and swapping them would be a silent bug. With keyword-only parameters the call must say `timeout=5, retries=2`, which reads clearly and keeps working even if the author later reorders or adds options. Parameters placed after `*args` are keyword-only in the same way, because `*args` swallows every remaining positional value.

**Rule of thumb.** Spread with `*` and `**` when your values already live in a list or dict. Put a bare `*` in front of options and flags, so calls must name them.

> "In a call, `*` spreads a list into positional arguments and `**` spreads a dict into keyword arguments, then the call is checked as usual. In a definition, a bare `*` makes the parameters after it keyword-only, which forces clear calls like `timeout=5`."
