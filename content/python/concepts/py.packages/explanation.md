A **package** is a folder of modules. A module is one `.py` file; a package groups related files under one name, and an `__init__.py` file inside the folder marks it as a package.

Why care: every library you install is a package, and "module vs package?" and "what does `__init__.py` do?" are common first questions.

```
project/
    main.py
    shop/
        __init__.py
        cart/
            __init__.py
            totals.py      # def total(prices): return sum(prices)
```

`shop` is a package and `cart`, a package inside it, is a **subpackage**. From `main.py`:

```python
import shop.cart.totals
print(shop.cart.totals.total([2, 3]))    # 5

from shop.cart.totals import total
print(total([2, 3]))                     # 5
```

**The dots are folders.** Python resolves `shop.cart.totals` one level at a time, from left to right:

1. `shop`: find the `shop` folder and run `shop/__init__.py`.
2. `shop.cart`: look inside it for `cart` and run `cart/__init__.py`.
3. `shop.cart.totals`: find `totals.py` inside `cart` and run it.

Each step is an ordinary import, so each file runs **only once**; later imports reuse it. If `shop/__init__.py` contained `print("init shop")`, that line would print before anything in `totals.py`.

**What `__init__.py` is for.** It is the package's own module: importing `shop` runs it. Most of the time it is empty, and its presence simply says "this folder is a package". It can also do setup, or lift names up to the top so users need a shorter path:

```python
# shop/__init__.py
from shop.cart.totals import total
```

Now anyone can write `from shop import total` without knowing the folders inside. Libraries use this to offer a simple public surface while keeping their files organised.

Python can also import a folder that has no `__init__.py`, but adding one is the normal, explicit way to say "this is a package".

> "A module is one .py file; a package is a folder of modules with an `__init__.py`. A dotted import walks the folders one level at a time, running each `__init__.py` once, and `__init__.py` can re-export names to give a shorter import path."
