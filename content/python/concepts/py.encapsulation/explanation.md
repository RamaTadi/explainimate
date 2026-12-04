**Encapsulation** means keeping an object's data together with the methods that use it, and letting outside code change the data only through those methods. Python does this by **agreement**, not by locking anything.

Why care: "Does Python have private variables? What is `_x` vs `__x`?" is asked in almost every Python interview, and the honest answer is "no, not truly".

```python
class Account:
    def __init__(self, owner, balance):
        self.owner = owner          # public
        self._balance = balance     # internal by convention
        self.__pin = "1234"         # name gets mangled

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self._balance += amount

a = Account("Ada", 100)
a.owner            # 'Ada'
a._balance         # 100   (works, but you were asked not to)
a.__pin            # AttributeError
a._Account__pin    # '1234'
```

**No underscore: public.** Part of the class's promised interface. Anyone may read or use it.

**One underscore, `_balance`: "internal".** Python does **nothing** special; access still works. The underscore is a signal to other programmers: "this is an implementation detail; it may change; don't touch it from outside". Tools and IDEs respect it, for example by hiding it from suggestions.

**Two underscores, `__pin`: name mangling.** Inside a class body, Python **renames** any name that starts with two underscores (and doesn't end with two) to `_ClassName__name`. So `self.__pin` is stored as `_Account__pin`. Inside the class's own methods `self.__pin` is renamed the same way, so it keeps working. Outside, `a.__pin` is not renamed and finds nothing.

Mangling is **not security**: `a._Account__pin` still works. Its real purpose is to stop a **subclass** from accidentally overwriting a parent's attribute by reusing the same name, because each class's `__name` gets its own class name glued on.

**What to do in practice.** Use a single underscore for internal data. Give outside code methods such as `deposit` that check their input, so the object can't be put into a bad state. Use double underscores only to avoid clashes with subclasses. Names like `__init__` that also **end** with two underscores are special methods and are never renamed.

> "Python has no real private members. `_x` is a convention for internal use; `__x` triggers name mangling to `_Class__x`, which prevents accidental clashes in subclasses, not access. Encapsulation comes from a clean public interface of methods."
