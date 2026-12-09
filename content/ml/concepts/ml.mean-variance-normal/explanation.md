Two numbers summarise most data: **where its centre is** and **how spread out it is**. The normal distribution is the bell-shaped pattern many measurements follow.

Why care: feature scaling, outlier handling and statistical tests all rest on these ideas. Interviewers ask "mean or median with outliers?", "what is standard deviation?" and "what is a normal distribution?"

```python
import statistics as st
d = [2, 4, 4, 4, 5, 5, 7, 9]
print(st.mean(d), st.median(d))       # 5 4.5
print(st.pvariance(d), st.pstdev(d))  # 4 2.0
d.append(41)                          # a typo for 4.1
print(st.mean(d), st.median(d))       # 9 5
```

**Centre.** The **mean** is the sum divided by the count (40 / 8 = 5), the balance point of the data. The **median** is the middle value after sorting; with an even count it is halfway between the two middle values (4.5).

**Outliers.** An **outlier** is a value far from the rest. One wrong value, 41, drags the mean from 5 to 9, but the median only moves to 5, because it depends on position, not size. So the median is **robust**: prefer it for skewed data such as salaries or house prices.

**Spread.** The **variance** is the average squared distance from the mean: (9+1+1+1+0+0+4+16) / 8 = 4. Squaring makes every distance positive and makes big misses count more. Its units are squared, so we usually report the **standard deviation**, its square root: 2. When estimating from a sample, libraries often divide by n − 1 instead of n (`st.variance`); the idea is the same.

**The normal distribution.** Measure many heights and draw a histogram (counts per range): values pile up in a symmetric bell around the mean. That is the **normal distribution**, fully described by its mean and standard deviation. About **68%** of values fall within 1 standard deviation of the mean and about **95%** within 2. So a value 3 standard deviations away is rare and worth checking.

Many methods assume roughly normal data or standardise features (subtract the mean, divide by the standard deviation), so knowing these three ideas is step one.

> The mean is the average and is pulled by outliers; the median is the middle value and is robust. Variance is the average squared distance from the mean, and standard deviation is its square root. A normal distribution is a bell curve: about 68% within one standard deviation, 95% within two.
