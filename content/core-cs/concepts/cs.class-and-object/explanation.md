A **class** is a blueprint that describes a kind of thing. An **object** is one actual thing built from that blueprint.

Why care: "What is the difference between a class and an object?" opens almost every object-oriented programming (OOP) round. Every other OOP idea builds on it.

A class lists two things:

- **Fields** (also called attributes): the data each object holds, such as a car's colour and speed.
- **Methods**: functions that every object of the class can run, such as `accelerate`.

```python
class Car:
    def __init__(self, color):   # the constructor
        self.color = color       # a field on this object
        self.speed = 0

    def accelerate(self, by):    # a method
        self.speed += by

red = Car("red")     # build one object
blue = Car("blue")   # build another
red.accelerate(30)
print(red.speed, blue.speed)   # 30 0
```

Writing `class Car` creates no car. It only describes what a car will look like. Calling `Car("red")` builds a new object, also called an **instance** of `Car`.

The **constructor** is the special method that runs automatically when an object is created. In Python it is named `__init__`; in Java or C++ it has the same name as the class. Its job is to give the new object its starting field values.

`self` is the object the code is working on right now. Inside the constructor it is the brand-new object. When you call `red.accelerate(30)`, `self` is `red`.

Why does `blue.speed` stay 0? Each object keeps **its own copy of the fields**. Both cars share the same method code, written once in the class, but each method call changes only the object it was called on. So you can build a thousand cars from one class, and each remembers its own colour and speed.

A good mental picture: the class is a cookie cutter; objects are the cookies. One cutter, many cookies, and icing one cookie leaves the others plain.

> A class is a blueprint that defines fields and methods; an object is an instance built from it with its own field values. The constructor runs at creation to set those values, and methods act on whichever object they are called on.
