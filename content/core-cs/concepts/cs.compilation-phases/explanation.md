A compiler does not translate a program in one jump. It works in **phases**, and each phase hands its result to the next.

Why care: "What are the phases of a compiler?" and "What is a syntax tree?" are standard questions, and knowing the phases explains why different mistakes produce different kinds of error.

Take one line:

```
total = price * 2 + tax
```

To the compiler this starts as 23 characters, spaces included.

1. **Lexing** (also called scanning) groups characters into **tokens**, the words of the program. Each token has a kind: `total` is a name, `=` an operator, `2` a number. Spaces and comments are dropped.

2. **Parsing** arranges the tokens into a **syntax tree** using the language's grammar rules, the rules for which arrangements are legal. The tree shows structure: `=` at the top, `total` on its left, and on its right a `+` whose children are `price * 2` and `tax`. Because `*` binds tighter than `+`, the multiplication sits lower in the tree, so it is worked out first.

3. **Checking**, also called semantic analysis, walks the tree and asks whether it makes sense. Is every name defined? Do the types fit together, for example not adding a number to a list?

4. **Code generation** walks the tree from the bottom up and writes instructions:

```
LOAD   price
PUSH   2
MUL
LOAD   tax
ADD
STORE  total
```

These instructions are illustrative; real machine code looks different but follows the same order. Most compilers also have an **optimization** phase that simplifies the program first without changing what it does.

Each phase catches its own kind of mistake:

- `price $ 2`: `$` is not a valid character, so **lexing** fails.
- `(price * 2`: the bracket is never closed. That breaks the grammar, so **parsing** fails. This is a *syntax error*.
- `pricee * 2`: the line is well formed, but the name is not defined, so **checking** fails.

All of this happens before the program ever runs.

> A compiler works in phases: lexing turns characters into tokens, parsing builds a syntax tree from the grammar, semantic analysis checks names and types, and code generation, usually after optimization, emits machine instructions.
