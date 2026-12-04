A **parameter** is a name in the function's definition. An **argument** is the value you pass when you call it. Parameters are the empty sockets; arguments are the plugs.

Why care: "parameter vs argument?" and "what are the ways of passing arguments?" are first-round questions, and passing values in the wrong order is a quiet, common bug.

```python
def book(name, nights, room):        # parameters
    return f"{name}: {nights} nights, {room}"

book("Ada", 3, "twin")                # positional arguments
book(room="twin", name="Ada", nights=3)   # keyword arguments
book("Ada", room="twin", nights=3)    # mixed
# all three: 'Ada: 3 nights, twin'
```

**Positional arguments** fill the parameters **by order**: first value to the first parameter, and so on. Python only looks at the position, so `book(3, "Ada", "twin")` happily sets `name` to 3 and `nights` to "Ada". No error, just wrong output.

**Keyword arguments** fill parameters **by name**: `nights=3` goes to `nights` wherever you write it. The order no longer matters, and the call explains itself. `book("Ada", 3, True)` leaves the reader guessing; `book("Ada", 3, breakfast=True)` does not.

**Mixing.** You can combine both, but every positional argument must come **before** any keyword argument. `book(name="Ada", 3, "twin")` is a `SyntaxError`: "positional argument follows keyword argument". Python could not tell which socket 3 belongs to.

**Errors Python checks for you.** Every parameter without a default must receive exactly one value:
- `book("Ada", 3)` → `TypeError: book() missing 1 required positional argument: 'room'`
- `book("Ada", 3, "twin", name="Bo")` → `TypeError: got multiple values for argument 'name'`
- `book("Ada", 3, rooms="twin")` → `TypeError: unexpected keyword argument 'rooms'`

These errors are friends: they stop a bad call at the line where it happens.

**Rule of thumb.** Use positional arguments for the one or two obvious inputs (`area(3, 4)`). Use keywords when there are several parameters, when values could be confused, or for flags like `True`/`False`, so a reader can check the call without opening the definition.

> "Parameters are the names in the definition; arguments are the values in the call. Positional arguments match by order, keyword arguments by name in any order, and positionals must come first. Keywords make calls with many or similar values readable and safe."
