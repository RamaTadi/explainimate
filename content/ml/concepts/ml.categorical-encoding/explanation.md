Models do arithmetic on numbers. A column of words such as `colour = red, green, blue` must be turned into numbers first. This is called **encoding**, and the way you do it changes what the model believes.

Why care: "one-hot vs label encoding?" is a standard fresher question, and the wrong choice quietly feeds the model false information.

**Example.** Four rows with a `colour` column:

```text
colour   label code   is_red  is_green  is_blue
red      0            1       0         0
green    1            0       1         0
blue     2            0       0         1
green    1            0       1         0
```

**Label encoding** gives each category an integer. It is compact, but the numbers carry meaning the words never had: blue (2) looks "bigger" than red (0), and green (1) sits exactly halfway between them. A model that multiplies features by weights, such as linear regression, or one that measures distances, such as k-nearest neighbours, takes that order seriously.

**One-hot encoding** makes one 0/1 column per category. Each row has a single 1 in the column of its category. No category is bigger than another, and all are the same distance apart, so nothing false is implied. It is the safe default for categories with no natural order.

**Ordinal encoding** also uses integers, but only when the categories **really are ordered**: `small < medium < large` becomes 0, 1, 2. Here the order is true information, so keeping it helps.

Tree models split on thresholds ("code below 1.5?"), so they are less harmed by integer codes. One-hot is still the safer choice for unordered categories.

**Many values.** A `city` column with 10,000 cities would become 10,000 one-hot columns, almost all zeros, and rare cities have too few rows to learn anything. Common fixes: group rare values into an `other` category, or use target encoding (replacing each city by the average label for that city), which needs care to avoid cheating.

> "Label encoding maps categories to integers, which invents an order, so use it only for truly ordered categories (ordinal encoding). One-hot makes one 0/1 column per category and implies no order. For very many values, group rare ones or use target encoding."
