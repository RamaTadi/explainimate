An **instance attribute** belongs to one object. A **class attribute** belongs to the class and is shared by every object made from it.

Why care: "class vs instance variable?" is a common first question, and the shared-list bug it explains appears in real code reviews.

```python
class Dog:
    species = "canine"           # class attribute: one, shared

    def __init__(self, name):
        self.name = name         # instance attribute: one per dog

rex = Dog("Rex")
fido = Dog("Fido")
print(rex.species, fido.species)     # canine canine

Dog.species = "wolf"
print(rex.species, fido.species)     # wolf wolf
```

**Where each one lives.** A variable assigned in the class body, like `species`, is stored **once, on the class**. A value assigned as `self.name = ...` is stored **on each object**. So there is one `species` box and one `name` box per dog.

**How Python reads `rex.species`.** It looks in the object first. If `rex` has no own `species`, it looks in rex's class and uses `Dog.species`. That is why changing `Dog.species` shows up in every dog at once: none of them has its own copy, so all of them read the shared one.

**Assigning through an object makes a copy.**

```python
rex.species = "robot"
print(rex.species, fido.species, Dog.species)   # robot wolf wolf
```

`rex.species = ...` never changes the class. It creates an instance attribute on `rex` that hides the class one. Fido still reads the class value.

**The shared-list trap.** A mutable (changeable) value as a class attribute is shared too:

```python
class Cat:
    tricks = []                  # one list for ALL cats

a, b = Cat(), Cat()
a.tricks.append("sit")
print(b.tricks)                  # ['sit']
```

`append` does not assign anything; it changes the one shared list. The fix is to create per-object data in `__init__`: `self.tricks = []`.

**Rule of thumb.** Use class attributes for constants that every instance shares, such as `species` or a default setting. Put anything that differs per object, and every list or dict, in `__init__` with `self.`.

> "A class attribute lives once on the class and is shared; an instance attribute lives on each object. Lookup checks the instance, then the class. Assigning via an instance creates a shadowing copy, and a mutable class attribute is shared by everyone."
