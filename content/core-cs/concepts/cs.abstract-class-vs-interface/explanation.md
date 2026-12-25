An **abstract class** is a partly built parent class: it can share code and data with its children but can never be created on its own. An **interface** is a pure contract: a list of methods a class promises to provide, with no data of its own.

Why care: "Abstract class vs interface, and when would you use which?" is one of the most asked object-oriented questions.

```java
abstract class Animal {
    String name;                                 // shared field
    void breathe() { System.out.println("in, out"); }   // shared code
    abstract String sound();                     // no body: children must write it
}
class Dog extends Animal {
    String sound() { return "Woof"; }
}

interface Swimmer { void swim(); }               // a promise only

class Duck extends Animal implements Swimmer {
    String sound() { return "Quack"; }
    public void swim() { System.out.println("paddle"); }
}
class Submarine implements Swimmer {
    public void swim() { System.out.println("dive"); }
}
```

An **abstract method** has a name and parameters but no body. Any class with one is abstract: `new Animal()` is refused, because a real object must be complete. `Dog` inherits `name` and `breathe` for free and supplies the missing `sound`.

`Swimmer` contains no code and no fields. `Duck` and `Submarine` have nothing else in common, yet both can promise `swim()`. Code that accepts any `Swimmer` now works with both.

The key differences:

- **State and code**: an abstract class can hold fields, constructors and finished methods. An interface holds no per-object fields; some languages allow default method bodies.
- **How many**: a class can extend only **one** class, abstract or not, but can implement **many** interfaces.
- **Relationship**: an abstract class says what something *is* (a Dog *is an* Animal). An interface says what it *can do* (a Submarine *can* swim).

When to use which:

- Closely related classes that share code or data: **abstract class**.
- A capability that unrelated classes need, or a class that needs several roles: **interface**.

Python has no separate interface keyword. A class built on `abc.ABC` with `@abstractmethod` plays both roles, and Python allows several parent classes.

> An abstract class is an incomplete parent that can share state and code; a class extends only one. An interface is a pure contract of methods that unrelated classes can implement, and a class can implement many. Use abstract classes for is-a families, interfaces for can-do capabilities.
