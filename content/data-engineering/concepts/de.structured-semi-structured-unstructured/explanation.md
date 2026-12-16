Data comes in three shapes, depending on how much of its meaning is already labelled: **structured**, **semi-structured** and **unstructured**.

Why care: the shape decides how you store data and how much work it takes before anyone can query it. "What is the difference, with examples?" is a standard fresher question.

**Structured** data fits fixed rows and columns. Every row has the same columns, and each column holds one type of value, such as a number or a date. A SQL table and a CSV file with fixed columns are structured. You can query it with SQL straight away.

**Semi-structured** data labels each value with a name, called a **key**, but there is no fixed table shape. One record may have a field the next one lacks, and values can **nest**: a list or another record sits inside a field. JSON (a text format of `"key": value` pairs), XML and most application logs are semi-structured.

**Unstructured** data has no labelled fields at all. Photos, audio, video, PDFs and free-text emails are unstructured. The meaning is inside the content, and a program must extract it before you can filter or count anything.

```
structured       order_id | customer | amount
                 1001     | Asha     | 25.00

semi-structured  {"order_id": 1002,
                  "customer": {"name": "Ravi"},
                  "items": [{"sku": "A1", "qty": 2}]}

unstructured     "Hi, order 1001 arrived broken. Refund please."
                 photo_of_box.jpg
```

**What the data engineer does with each.**
- Structured: load it and query it.
- Semi-structured: **parse** the keys and **flatten** them into columns. `customer.name` becomes a `customer_name` column; a missing key becomes NULL (empty).
- Unstructured: store the file itself, plus a small table of facts about it (name, size, upload time). An extra step, such as text extraction or a machine-learning model, pulls out fields like "order number mentioned".

The rule of thumb: the more structure data has, the less work it takes to query. Most companies hold all three. A large share of new data, such as app events and API responses, is semi-structured JSON.

> Structured data has a fixed table shape, like SQL rows. Semi-structured data labels values with keys but each record's shape can vary or nest, like JSON. Unstructured data has no labelled fields, like images or emails, so fields must be extracted first.
