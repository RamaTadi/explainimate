**Graceful degradation** means that when one part of a system fails, you lose that feature, not the whole product. The rest keeps working, perhaps in a simpler form.

Why care: "what do you show when a dependency is down?" is a common interview question, and the answer separates systems that bend from systems that break.

**The problem.** A product page is built from four services: catalog (product details), pricing, reviews and a recommender. The code waits for all four and treats any error as fatal:

```python
recs = get_recommendations(pid)   # raises if the recommender is down
```

When the recommender is down, the customer sees "500: something went wrong". A nice-to-have row has taken down the page that sells the product.

**Degrade instead.**

```python
def product_page(pid):
    product = get_product(pid)       # core: no fallback
    try:
        recs = get_recommendations(pid, timeout=0.3)
    except (Timeout, ServiceError, CircuitOpen):
        recs = cached_bestsellers()  # optional: degrade
        metrics.count("recs_fallback")
    return render(product, recs)
```

Now the page loads with product, price and reviews, and the recommendations row shows cached best-sellers. Most customers never notice.

**Decide before the outage.** Sort every feature into:
- **Core**: without it the page is useless, such as the product and its price. If core fails, show a clear error.
- **Optional**: reviews, recommendations, the "recently viewed" list. If optional fails, use a **fallback**.

**Common fallbacks.**
- Hide the section.
- Show **stale cached data**, such as yesterday's best-sellers.
- Show a simple default, the same popular items for everyone.
- Switch to a **reduced mode**: browsing works while checkout is paused, or the site becomes read-only.

**How it fits with other tools.** A short **timeout** stops the page waiting on a slow dependency, and a **circuit breaker** makes repeated failures fail fast. Both hand control to the fallback.

**Don't hide it.** Count every fallback with a metric and alert on it. A degraded mode that nobody sees can stay broken for weeks. Test fallbacks too, by switching a dependency off in a test environment, because untested fallback code tends to fail exactly when needed.

> I classify features as core or optional. Optional ones get a planned fallback, such as hiding the section or serving cached data, triggered by timeouts and circuit breakers, so the core keeps working. I record every fallback so degraded mode is visible.
