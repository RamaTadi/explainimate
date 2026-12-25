When you write `obj.attr`, Python searches a fixed list of places, in order, and uses the **first match**: the object itself, then its class, then the parent classes. If all of them fail, a fallback hook gets one last chance.

Why care: this one rule explains why instance values hide class values, how inheritance finds methods, and the interview question "`__getattr__` vs `__getattribute__`?".

```python
class Base:
    kind = 'base'

class Dog(Base):
    sound = 'woof'
    def __getattr__(self, name):     # only if the search fails
        return f'no {name!r}, default'

d = Dog()
d.name = 'Rex'

d.name    # 'Rex'        found in d's own __dict__
d.sound   # 'woof'       found in class Dog
d.kind    # 'base'       found in parent Base
d.color   # "no 'color', default"   __getattr__
```

**The search order for `d.attr`.**
1. The instance's own `__dict__`: the dictionary holding the values set on this object, like `name`.
2. The class, `Dog`.
3. The parent classes, in **MRO** (method resolution order) order: `Base`, then `object`, the class every class inherits from.
4. Nothing found? Python calls `__getattr__(self, name)` if the class defines it. Otherwise it raises `AttributeError`.

**First match wins.** So `d.sound = 'yap'` puts `sound` in `d.__dict__`, and from then on `d.sound` is `'yap'`. `Dog.sound` is still `'woof'`; the instance value just **shadows** it.

**One exception: properties.** A property defined on the class is checked before the instance's `__dict__`. That is how a property can control reading and writing an attribute even though the value seems to live on the object.

**`__getattribute__` vs `__getattr__`.**
- `__getattribute__` is the method that **performs** this whole search. It runs on **every** attribute access. Overriding it is rare and easy to get wrong.
- `__getattr__` runs **only when the normal search fails**. It is the safe hook for defaults, proxies or friendly error messages.

> "`obj.attr` checks the instance `__dict__`, then the class, then the parents in MRO order, and uses the first match; a property on the class wins even over the instance. `__getattribute__` runs that search on every access; `__getattr__` is only the fallback when it fails."
