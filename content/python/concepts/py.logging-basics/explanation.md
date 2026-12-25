`print` is fine for a quick look, but real programs use the **`logging`** module. Every log message carries a **level** saying how important it is, and one setting decides which levels are kept.

Why care: "why use `logging` instead of `print`?" and "what are the log levels?" are common questions, and logs are how you find out what a program did when you were not watching.

```python
import logging

logging.basicConfig(level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s")

logging.debug("raw row: %s", row)
logging.info("loaded 120 rows")
logging.warning("3 rows had no price")
logging.error("could not save report")
```

Output:

```text
2026-12-04 10:15:02,331 INFO loaded 120 rows
2026-12-04 10:15:02,332 WARNING 3 rows had no price
2026-12-04 10:15:02,332 ERROR could not save report
```

**The levels, from least to most serious:**
- `DEBUG`: detail that helps a developer investigate.
- `INFO`: normal progress.
- `WARNING`: something odd happened, but the program carries on.
- `ERROR`: something failed.
- `CRITICAL`: the program may not be able to continue.

**The threshold is a filter.** `level=logging.INFO` means "keep INFO and anything more serious". The debug message is dropped. Set the level to `DEBUG` while investigating and every message appears; set it to `WARNING` in production and only problems are recorded. **The logging calls in your code never change**, only the one setting. Without any setting, the threshold is `WARNING`, which is why a lone `logging.info(...)` seems to do nothing.

The `format` setting stamps each line with the time and level. `basicConfig` can also send messages to a file instead of the screen.

**Compare print.** A `print` always appears. It has no level, so you cannot tell an error from chatter; no time, so you cannot tell when it happened; and the only way to quiet it is to delete it. That is fine for a five-minute experiment, but not for a program other people run.

> "`logging` gives every message a level, from DEBUG to CRITICAL, and a single threshold decides which are kept, with timestamps and a destination like a file. `print` has no levels, no filter and no time, so you cannot turn it down without editing code."
