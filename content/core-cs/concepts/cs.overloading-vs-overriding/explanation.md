**Overloading** and **overriding** both reuse a method name, but they solve different problems and are decided at different times.

Why care: "Overloading vs overriding?" is one of the most common fresher questions, and the follow-up usually tests *when* each choice is made.

```java
class Printer {
    void print(int n)    { System.out.println("number " + n); }
    void print(String s) { System.out.println("text " + s); }
}

class Animal {
    String speak() { return "..."; }
}
class Dog extends Animal {
    @Override
    String speak() { return "Woof"; }
}

new Printer().print(42);     // number 42
new Printer().print("hi");   // text hi

Animal a = new Dog();
a.speak();                   // "Woof"
```

**Overloading** happens inside one class: two or more methods share a name but differ in their **parameter list**, the number or types of inputs. The compiler, the tool that checks and translates code before it runs, looks at the argument types of each call and picks the matching method. `print(42)` goes to the `int` version and `print("hi")` to the `String` version. A different return type alone is not enough. Overloading is a convenience: one sensible name for closely related actions.

**Overriding** happens between a parent and a child class: the child redefines a method with the **same name and the same parameters**, replacing the parent's behaviour. The choice is made **while the program runs**, from the object's actual class. In `Animal a = new Dog()`, the variable is declared as an `Animal`, but the object is a `Dog`, so `a.speak()` returns `"Woof"`. The `@Override` label asks the compiler to check that a parent method with that exact signature really exists, so a typo becomes an error instead of a silent new method.

In short: overloading = same class, different parameters, chosen at compile time (compile-time polymorphism). Overriding = child class, same signature, chosen at run time (runtime polymorphism).

Python supports overriding but not overloading: a second `def` with the same name replaces the first, so Python uses default or optional arguments instead.

> Overloading is several methods with one name and different parameters in the same class, picked by the compiler from argument types. Overriding is a subclass redefining a parent method with the same signature, picked at run time from the object's actual class.
