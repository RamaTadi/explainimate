Real data is never clean. Three problems matter most.

- **Noise**: random scatter. Similar houses sell for different prices for reasons the data does not record. A good model learns the trend, not the scatter.
- **Outliers**: points far from all the others. An outlier is either an **error**, such as a price typed as $60,000 instead of $360,000, or a **real but rare** case, such as a mansion or a fraudulent payment.
- **Bad labels**: the answer column itself is wrong, such as a normal email marked as spam by mistake.

Why care: a model learns whatever the data says, mistakes included. Interviewers ask "how do you handle outliers?" to see whether you investigate or just delete.

**Why one outlier does so much damage.** Fitting a line by squared error makes each point's pull grow with the square of its gap. Eight houses give a clean trend: about $3,050 more per extra m². Add one typo, a 125 m² house recorded at $60,000, and the best line flattens to about $1,360 per m². One row out of nine more than halved the slope. The mean is pulled the same way, which is why the median is called **robust**: one extreme value barely moves it.

**How to handle an outlier: investigate first.**

1. Look at the actual row. Is it physically possible?
2. If it is an **error**, fix it from the source, or remove the row if you cannot.
3. If it is **real**, keep it. It may be exactly what matters: in fraud detection the outliers are the signal. You can cap extreme values at a sensible limit, or use a loss that grows with the plain size of the error instead of its square, so one point cannot dominate.
4. Write down what you did, and apply the same rule to new data at prediction time.

**How to handle bad labels.** Spot-check a random sample by hand. Review the examples where a trained model confidently disagrees with the label; many turn out to be labelling mistakes.

> Noise is random scatter, outliers are points far from the rest, and bad labels are wrong answers. Squared-error fits get dragged by outliers, so I investigate each one: fix data errors, keep real rare cases with capping or a robust loss, and spot-check labels.
