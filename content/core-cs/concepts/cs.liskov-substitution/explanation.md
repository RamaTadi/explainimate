The **Liskov substitution principle** (LSP), the L in SOLID, says: **an object of a subclass must work anywhere its parent is expected.** Code written for the parent should not break, or even notice, when it gets a child instead.

Why care: "Explain LSP; what is the Square/Rectangle problem?" is a classic interview question.

Put another way, a subclass must keep **every promise its parent makes**. It may not demand more from the caller, and it may not deliver less.

The classic trap:

```python
class Rectangle:
    def __init__(self, w, h): self.w, self.h = w, h
    def set_width(self, w):  self.w = w
    def set_height(self, h): self.h = h
    def area(self): return self.w * self.h

class Square(Rectangle):          # "a square is a rectangle"
    def set_width(self, w):  self.w = self.h = w
    def set_height(self, h): self.w = self.h = h

def resize(r):
    r.set_width(5)
    r.set_height(4)
    return r.area()

print(resize(Rectangle(1, 1)))   # 20
print(resize(Square(1, 1)))      # 16
```

`resize` was written for rectangles and relies on a promise: *setting the height leaves the width alone*. A `Square` must break that promise to stay square: `set_height(4)` also sets the width to 4, so the area is 16, not 20. Nothing crashed and the types look fine, yet the caller is silently wrong. That is an LSP violation.

The lesson: inheritance should follow **behaviour**, not real-world wording. In maths a square is a rectangle; in code, a mutable `Square` does not behave like a mutable `Rectangle`.

The fix is a hierarchy where no promise can be broken. Make both **siblings** under a `Shape` that only promises `area()`, and set their sizes once, in the constructor:

```python
class Shape:
    def area(self): raise NotImplementedError

class Rectangle(Shape):
    def __init__(self, w, h): self.w, self.h = w, h
    def area(self): return self.w * self.h

class Square(Shape):
    def __init__(self, side): self.side = side
    def area(self): return self.side ** 2
```

Warning signs of an LSP violation:

- a subclass overrides a method only to raise "not supported";
- callers need `isinstance` checks to treat one subclass specially.

> LSP: a subclass must be usable anywhere its parent is, keeping all the parent's promises. A Square that changes both sides breaks code that resizes Rectangles, so it should not inherit from a mutable Rectangle.
