**ORC** (Optimized Row Columnar) is a columnar file format that grew up in the Hadoop and Hive world of big data tools. Despite "Row" in its name, it stores data **column by column**, just like Parquet.

Why care: "What is ORC and how does it compare with Parquet?" is a common follow-up once you have explained Parquet. The good answer is short: same idea, different ecosystem.

**The layout is a near twin of Parquet.**

| Parquet | ORC | role |
|---|---|---|
| row group | **stripe** | a large batch of rows |
| column chunk | column data in the stripe | one column's values, compressed |
| chunk min/max | stripe indexes and stats | let readers skip data |
| footer | file footer | schema, where everything sits, statistics |

So ORC gets the same three benefits you already know:
- **Column pruning**: read only the columns a query names.
- **Compression**: similar values sit together and shrink well.
- **Skipping**: statistics let a reader skip stripes that cannot match a filter.

In pandas it works the same way:

```python
import pandas as pd

df.to_orc("orders.orc")
pd.read_orc("orders.orc", columns=["amount"])   # reads only that column
```

ORC also keeps lightweight indexes for smaller slices of rows inside each stripe, so it can sometimes skip at a finer grain. In practice the speed of the two formats is broadly similar; which is faster depends on the data and the engine.

**Why Parquet usually wins: ecosystem.** A file format is only as useful as the tools that read it.
- Parquet is the default format in Spark.
- It is the natural format of pandas and pyarrow workflows.
- Delta Lake tables store their data only as Parquet files.
- Almost every query engine and cloud warehouse reads Parquet directly.

ORC is strongest where Hive-based platforms already use it. So the practical rule: **default to Parquet**; choose ORC when your existing platform is built around it, and do not convert a working ORC estate just for fashion.

The interview signal here is judgment: the two formats are technically close, and an experienced engineer chooses by what the surrounding tools support, not by small benchmark differences.

> ORC is a columnar format from the Hive world: stripes of rows, column data, min/max indexes and a footer, so it gets the same pruning, compression and skipping as Parquet. Speed is similar; Parquet usually wins because far more engines support it by default.
