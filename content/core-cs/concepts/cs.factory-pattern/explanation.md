A **factory** is a function or object whose job is to create objects. The choice of *which* class to build lives in that one place, instead of in every caller.

Why care: "What is the factory pattern?" and "factory vs abstract factory?" are standard design-pattern questions.

Without a factory, each caller picks the class itself:

```python
if kind == "circle":
    shape = Circle(size)
elif kind == "square":
    shape = Square(size)
```

When that choice is copied into many files, adding a new shape means finding and editing every copy.

With a factory, the choice is written once:

```python
SHAPES = {
    "circle": Circle,
    "square": Square,
}

def make_shape(kind, size):
    return SHAPES[kind](size)    # look up the class, then build it

shape = make_shape("square", 3)
print(shape.area())    # 9
```

How it works:

1. The caller asks the factory for a "square" of size 3.
2. The factory looks up the name in its table, finds the Square class and builds `Square(3)`.
3. It hands the object back. The caller only calls `area()`, a method every shape has. It never wrote the word `Square`.

That last point is **polymorphism**: different classes answer the same method call in their own way, so the caller does not need to know which one it has.

The pay-off comes when things change. To add a Triangle, you write the class and add **one line to the factory table**. Every caller keeps working and can ask for "triangle" right away. A factory also makes it easy to build something else in tests, such as a fake object.

A common follow-up is the **abstract factory**: a factory object that creates a whole family of related objects that must match. A `LightTheme` factory makes a light button and a light menu; a `DarkTheme` factory makes the dark ones. Code is handed one factory and asks it for each widget, so swapping the factory changes every widget together and the styles can never be mixed.

> A factory puts object creation in one place: callers ask for what they want and get an object of the right class without naming it, so adding a type changes only the factory. An abstract factory creates a family of matching objects.
