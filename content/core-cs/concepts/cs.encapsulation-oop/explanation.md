**Encapsulation** means an object keeps its data together with the methods that work on that data, and hides the data so outside code can only reach it through those methods.

Why care: "What is encapsulation?" and "What are access modifiers?" are near-certain fresher questions. Encapsulation is also why a class can promise rules like "the balance is never negative".

```java
class Account {
    private int balance = 0;

    public void deposit(int amount) {
        if (amount > 0) balance += amount;
    }
    public int getBalance() { return balance; }
}

Account acct = new Account();
acct.balance = -500;   // compile error: balance is private
acct.deposit(-500);    // ignored by the check
acct.deposit(100);
acct.getBalance();     // 100
```

The words `private` and `public` are **access modifiers**: labels that say which code may use a member (a field or method).

- **private**: only code inside the class.
- **protected**: the class and its child classes.
- **public**: any code.

Here `balance` is private, so the direct write fails before the program even runs. The only way in is `deposit`, a public method that checks the amount first. Reading goes through `getBalance`, a **getter**: a method whose job is to return a field. A **setter** is the matching method that changes a field, with checks.

Why bother?

- **One guard, in one place.** Every change passes the same check, so no caller can break the rule.
- **Freedom to change.** The class could store the balance in cents tomorrow. Callers use only `deposit` and `getBalance`, so they never notice.

Python has no `private` keyword. A leading underscore, as in `_balance`, tells other programmers "internal, don't touch", but nothing enforces it. The idea is the same: outside code should go through methods.

Encapsulation is not the same as abstraction. Encapsulation is about **protecting data** behind methods. Abstraction is about **hiding complexity** behind a simple interface. They often appear together.

> Encapsulation bundles data with the methods that operate on it and restricts direct access using access modifiers such as private, protected and public. Outside code goes through methods, so the object can enforce its own rules and change its internals freely.
