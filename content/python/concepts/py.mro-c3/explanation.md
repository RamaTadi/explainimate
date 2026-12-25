A class can **inherit** from other classes, its **bases** or parents, and reuse their methods. When a class has several bases, Python needs one clear order in which to search them. That order is the **MRO**, the *method resolution order*. Every class stores it as `Cls.__mro__`.

The MRO decides which method runs, and `super()` follows it. Interviewers like the "diamond" case because the answer surprises most people.

```python
class A:
    def greet(self): print('A')
class B(A):
    def greet(self): print('B'); super().greet()
class C(A):
    def greet(self): print('C'); super().greet()
class D(B, C):
    def greet(self): print('D'); super().greet()

D().greet()       # D B C A
D.__mro__         # (D, B, C, A, object)
```

**The rules.** Python builds the MRO with an algorithm called **C3**. It keeps three promises:

1. A class always comes **before its parents**.
2. Bases are searched in the **order you wrote them**: `D(B, C)` checks `B` before `C`.
3. A parent's own order is never reversed in a child.

In the diamond, that gives `D, B, C, A`. `A` waits until both of its children, `B` and `C`, are placed. If no order can keep all three promises, the `class` statement fails with `TypeError: Cannot create a consistent method resolution order`.

**`super()` is not "my parent".** It means "the **next** class after this one in the MRO of `self`'s class". Inside `B`, `super()` reaches `A` for a plain `B()` object, but `C` for a `D()` object. That is why each method in the diamond runs exactly once.

**Cooperative `__init__`.** Because a class can't know which class comes next, each `__init__` takes the arguments it needs, passes the rest on with `super().__init__(**kwargs)`, and every class in the chain calls `super()`.

> "The MRO is the order Python searches classes for a method. C3 builds it: children before parents, bases in written order, or a TypeError. super() means the next class in that order, not the parent."
