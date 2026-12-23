A **design pattern** is a **named, reusable solution to a design problem that keeps coming up** in object-oriented code. It describes the problem, which objects play which roles, and the trade-offs. It is a template for an idea, not a library and not code to paste.

Why care: "What are design patterns? Name the creational, structural and behavioural kinds" is a standard fresher question.

The biggest benefit is a **shared vocabulary**. "Make the price rules a strategy" or "the UI observes the cart" tells a teammate a whole design in a few words.

The classic patterns sort into three families, by the kind of problem they solve:

| family | the problem | examples |
|---|---|---|
| **creational** | how objects get **created** | Singleton, Factory, Builder |
| **structural** | how objects are **combined** | Adapter, Decorator, Facade |
| **behavioural** | how objects **communicate** and share work | Observer, Strategy, Command |

One line each:

- **Creational**: hide or control construction. A **Singleton** ensures exactly one instance (one config object). A **Factory** decides which class to create, so callers ask for "a shape" without naming `Circle`. A **Builder** assembles a complex object step by step.
- **Structural**: fit pieces together. An **Adapter** makes one interface look like another (a plug adapter). A **Decorator** wraps an object to add behaviour without changing its class (milk added to a coffee). A **Facade** gives one simple front door to a complicated subsystem.
- **Behavioural**: organise who talks to whom. An **Observer** lets a subject notify all its subscribers when it changes. A **Strategy** swaps one algorithm for another at runtime. A **Command** wraps a request as an object, so it can be queued or undone.

Patterns are SOLID ideas put to work: Decorator and Strategy use composition; Factory and Observer let code depend on abstractions.

Two cautions:

- Use a pattern when its problem actually appears. Forcing patterns into simple code breaks KISS and YAGNI.
- In Python some patterns shrink: because functions are ordinary values, a strategy can be just a function you pass in.

The five most asked in interviews (Singleton, Factory, Observer, Strategy, Decorator) each have their own lesson.

> A design pattern is a named, reusable solution to a recurring design problem. Creational patterns control how objects are created, structural patterns how they are combined, behavioural patterns how they communicate.
