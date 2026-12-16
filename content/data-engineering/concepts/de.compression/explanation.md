**Compression** rewrites data in fewer bytes by replacing repeated patterns with short codes. **Decompression** restores it exactly; nothing is lost. A **codec** (compressor-decompressor) is the algorithm that does both.

Why care: every data lake file is compressed, and "Why compress?" and "Snappy vs gzip?" are common interview questions.

**The core trick.** A `country` column often looks like this:

```text
PT PT PT US US PT PT PT
```

Written as runs, it becomes `PT×3 US×2 PT×3`: three short codes instead of eight values. Real codecs find many kinds of repeats, but the idea is the same: **repetition is what shrinks**.

**Why it pays off.** Compressed files cost less to store. More importantly, a query has fewer bytes to pull from disk or over the network. Reading is usually the slow part, so a scan of compressed data is often **faster**, even though the CPU must spend time decompressing.

**The trade-off: size vs CPU time.** Three codecs you will meet:

| codec | file size | speed |
|---|---|---|
| snappy | larger | fastest |
| gzip | small | slow |
| zstd (Zstandard) | small | fast, tunable by level |

Snappy is a common default for Parquet: it barely slows anything down. Gzip squeezes harder but costs much more CPU. Zstd usually gets close to gzip's size at close to snappy's speed, and its **level** setting lets you trade more CPU for a smaller file. Choose fast codecs for data that is read often; spend CPU on stronger compression for archives that are rarely read.

```python
df.to_parquet("orders.parquet", compression="zstd")   # or "snappy", "gzip"
```

**Why columnar files compress so well.** A Parquet column chunk holds one type of value, and similar values sit side by side, so there is lots of repetition. Mixed rows (`101,Ana,PT,30.00`) repeat far less. Parquet also compresses **each column chunk separately**, so a reader can still fetch only the chunks it needs.

**A trap with gzip on whole files.** A single big gzip-compressed CSV file can only be decompressed from the start, so one worker must read it all; it cannot be **split** among many workers. Compressing inside a format like Parquet avoids this.

> Compression trades CPU time for fewer bytes, and since reading bytes is usually slower than decompressing, it often speeds queries up. Snappy is fastest, gzip smallest but slow, zstd near gzip size at near snappy speed. Columnar data compresses best because similar values sit together.
