A **`str`** is text: a sequence of characters. **`bytes`** is raw data: a sequence of small numbers from 0 to 255, which is what files and networks actually store and send. An **encoding** is the rule that turns text into bytes and back.

This matters whenever text leaves your program: writing a file, sending a web request, reading data someone else saved. Pick the wrong rule and the text comes back garbled.

```python
s = "café"
b = s.encode("utf-8")       # text -> bytes
print(b)                    # b'caf\xc3\xa9'
print(len(s), len(b))       # 4 5
print(b.decode("utf-8"))    # café   (bytes -> text, same rule)
print(b.decode("latin-1"))  # cafÃ©  (wrong rule: garbled)
```

**How it works.** Every character has a **code point**: a number that names it in Unicode, the world-wide table of characters. `c` is 99 and `é` is 233. An encoding decides how each code point becomes bytes. **UTF-8**, the most common encoding, stores simple English letters as one byte each and other characters as two to four bytes. That is why the four characters of `"café"` take five bytes: `é` needs two.

The bytes themselves carry no label saying which rule made them. **Decoding** means reading bytes back into text, and it only works if you use the same rule that encoded them. Read the UTF-8 bytes of `é` with a different rule and each of its two bytes becomes its own wrong character, giving `Ã©`. Some rules fail loudly instead, raising a `UnicodeDecodeError`.

A `bytes` value is written with a `b` in front, like `b'caf\xc3\xa9'`. The `\xc3` part is just how Python shows a byte that is not a plain printable letter.

**Rule of thumb.** Decode bytes into `str` as soon as data comes in, work with `str` inside your program, and encode back to bytes only when data goes out. Always name the encoding, usually `"utf-8"`, instead of trusting a default.

> "`str` is text made of characters; `bytes` is raw numbers 0–255. Encoding turns text into bytes, decoding turns bytes back into text, and both sides must use the same encoding, usually UTF-8, or the text comes out garbled."
