An **instance member** belongs to one object. A **static member** belongs to the class itself, so there is exactly one copy, shared by every object.

Why care: "What is the difference between static and non-static members?" is a standard fresher question. It is also the root of bugs where one object's change shows up in all the others.

A member is anything defined in a class: a field (data) or a method (a function).

```python
class Dog:
    count = 0                 # static: one copy, on the class

    def __init__(self, name):
        self.name = name      # instance: one copy per object
        Dog.count += 1

    @staticmethod
    def kind():               # static method: no self
        return "canine"

a = Dog("Rex")
b = Dog("Bo")
print(a.name, b.name)   # Rex Bo
print(Dog.count)        # 2
print(Dog.kind())       # canine
```

Each `Dog` gets its own `name`: that is an **instance field**. But `count` lives on the class, not on any dog. Both constructor calls add 1 to that same single counter, so it reads 2. In Java, C++ and C# you mark such members with the keyword `static`; in Python, a variable written directly in the class body is shared the same way.

A **static method** belongs to the class too. It runs without any object, so it has no `self` and cannot read instance fields such as `name`. You call it on the class: `Dog.kind()`. Use it for helpers that need no per-object data.

How to choose:

- Data that differs per object (name, balance, position): **instance**.
- Data that is the same for all objects, or describes the whole group (a counter, a constant, a shared setting): **static**.

The catch: static data is **shared state**. Every object, and every thread, sees and changes the same copy. Keep static fields for things that truly belong to the whole class.

> An instance member belongs to each object, so every object has its own copy. A static member belongs to the class: one shared copy, reachable without an object. Static methods have no `this`/`self`, so they cannot touch instance fields.
