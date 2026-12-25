# Machine Learning (`ml.`) — curated concept priorities

_Research date: 2026-11-28. Domain folder `content/ml/` exists (domain.json only, zero concepts, no `ml.*` IDs in `content/ids.json`), so every ID below is free._

## Review (2026-11-28, audience: 20–50 LPA)

Reviewed for Indian SDE-2/senior ML, DS and MLE candidates (2–8 yrs), not research/staff loops. Own knowledge only, no web.

- **Tier 1: 23 → 22.** Demoted `ml.mle-and-map` to Tier 2 (derivation-heavy; MLE intuition is inlined as a chapter of `ml.cross-entropy-loss`, whose prerequisite is now `ml.bayes-theorem`). Everything else in Tier 1 is confirmed as essential at this level.
- **Tier 2: 19 → 20.** Added `ml.cnn-basics` and `ml.rnn-lstm-basics` (genai.md explicitly hands RNN/LSTM to this domain, and CNN/transfer learning is a staple of Indian DS/MLE breadth rounds). Added `ml.mle-and-map` (from Tier 1). Demoted `ml.loss-function-zoo` and `ml.curse-of-dimensionality` to Tier 3 (each is one chapter in a parent lesson).
- **Tier 3: 11 → 13** (the two demotions above).
- **Flagships:** unchanged (see CONCEPT_PRIORITIES.md).
- **Judgment tags** (Bayes, SVM, calibration, loss zoo, Tier 2/3 boundary) are marked `[judgment → confirmed]` or `[judgment → revised: ...]` inline.
- **Depth guidance:** `ml.xgboost-internals` stays Tier 2 but should lead with tuning order and practical behaviour; the second-order Taylor derivation is a short optional chapter. `ml.hypothesis-testing` + `ml.central-limit-theorem` are heavily asked for DS roles; keep them concrete.
- **Facts:** the research file has no dated/version facts. Technical claims checked from knowledge: AUC = Mann-Whitney **Verified**; RF variance ρσ²+(1−ρ)σ²/B **Verified**; XGBoost leaf weight −G/(H+λ) **Verified**; BN "internal covariate shift" disputed by Santurkar et al. 2018 **Verified**; AdamW (Loshchilov & Hutter), decoupled weight decay **Verified**; Bergstra & Bengio 2012 random search **Verified**; sigmoid max derivative 0.25 **Verified**; n ≈ 16σ²/δ² per arm (α=0.05, power 0.8) **Verified** (rule of thumb, for a two-sided test of a mean difference δ); log₂27 ≈ 4.75 bits **Verified**; optimal decision-tree learning NP-hard **Verified**; micro-F1 = accuracy for single-label multiclass **Verified**. **Corrected:** default `max_features` ≈ √p is the sklearn RandomForestClassifier default; sklearn's RandomForestRegressor default uses all features (and defaults change by version), so state the convention in notes. Citation counts, upvote counts and "N Qs" tallies attributed to question banks are **Unverified (beyond confident knowledge — check primary docs)**.
- **Skip additions:** none beyond the existing list; add "ML feature-selection catalogue (filter/wrapper/embedded) as its own lesson" to question-only (fold into L1, feature-importance).

---

## 1. Summary

- Across every source that lists real interview questions (the Chip Huyen ML Interviews Book, alexeygrigorev/data-science-interviews, amitshekhariitbhu's cheat sheet, alirezadir's MLE guide, Glassdoor/Blind snippets), the same core comes up again and again: **bias-variance/overfitting, regularization (L1 vs L2), validation/CV, classification metrics (precision/recall/F1, ROC vs PR), class imbalance, logistic/linear regression, trees → random forest → gradient boosting, gradient descent, and leakage**. That core is Tier 1.
- **Where candidates get burned** (interviewer reports): data leakage (imputing or scaling before the split, random splits on temporal data), class imbalance, choosing a threshold or metric, "test good / production bad", and not being able to *derive* anything (logistic-regression gradient, why L1 gives sparsity, NLL = cross-entropy).
- **Deep-learning basics** appear in breadth rounds (backprop, activations/vanishing gradients, optimizers, dropout/batchnorm). Keep them, but small: 1 in Tier 1 and 3 in Tier 2. Transformers, attention, LLMs and diffusion go to `genai.`.
- **Statistics underneath** (hypothesis tests/p-values, Bayes, MLE/MAP, CLT/CIs, A/B testing) is heavily asked for DS roles. No stats domain exists, so it lives here.
- **Animation fit is unusually strong** for this domain. Threshold sweeps, loss surfaces, gradient steps, tree splits, boosting residuals, the L1 diamond vs the L2 circle, PCA rotation and k-means iterations are all naturally step-wise. Items that are mostly definitions are marked "text/question-only".
- **Ranking method.** Tier 1 means multiple independent sources list it AND interviewer reports say people fail on it (source-backed). The order *within* tiers and the Tier 2/3 boundary are mostly expert judgment; entries say which.

---

## 2. Tier 1 — Must-have (22)

### ml.bias-variance-tradeoff — Bias–Variance Tradeoff & Over/Underfitting
- **Why:** This is the single most-cited ML theory question. It is in every list consulted: Chip Huyen 7.3 Q4–7, alexeygrigorev "Linear regression"/"Validation", Indeed, DataCamp, Exponent. *Source-backed.*
- **Probes:** Decompose expected squared error = bias² + variance + irreducible noise. "Train error low, val high: what do you do?" (and the reverse). How do k in kNN, tree depth, λ and number of trees in RF vs GBDT move bias and variance? What do learning curves show? Does more data help high bias? (No.)
- **Misconceptions:** "More complex is always higher variance", which ignores regularization and double descent. The clean decomposition is exact only for squared loss. "Variance" means variance over training sets, not the variance of predictions on one dataset. Adding data fixes variance, not bias.
- **Animation:** Resample many training sets, fit low-degree vs high-degree polynomials, and overlay the fan of fitted curves. The spread is variance and the offset of the mean curve is bias. Then show the U-shaped test-error curve vs complexity, with the train curve monotone down. Then learning curves (train/val error vs n) for the high-bias and high-variance cases. Optional chapter: double descent, marked as a caveat with notes. **Highly animation-worthy.**
- **Prereqs:** ml.regression-metrics (MSE).

### ml.cross-validation — Train/Validation/Test Splits & Cross-Validation
- **Why:** alexeygrigorev "Validation" section (6 Qs), Chip Huyen 7.3 Q8–11. A widely shared r/datascience interviewer post (521 upvotes, seen via search snippet) said many candidates did not know cross-validation. *Source-backed.*
- **Probes:** Why have three sets? How does k-fold work, and how do you choose k? Stratified, group and time-series splits. Nested CV when you tune and also want an unbiased estimate. Why is CV less common in deep learning? (Cost; large val sets suffice.) What does a "leaky" CV look like?
- **Misconceptions:** Tuning on the test set ("I only looked once"). Fitting preprocessing outside the folds. Thinking CV gives a model; it gives an *estimate*, and then you refit. Random k-fold on time series or on per-user rows.
- **Animation:** Data strip partitioned into k colored folds, rotating which is held out, with per-fold scores feeding a mean ± sd. Then a time-series expanding-window split (train always left of test), a GroupKFold where one user's rows stay together, and a nested-CV diagram (inner loop tunes, outer loop scores). **Animation-worthy.**
- **Prereqs:** ml.bias-variance-tradeoff.

### ml.data-leakage — Data Leakage & Train/Test Contamination
- **Why:** This is the top "burned on" topic. The r/datascience interviewer post said only one candidate could explain why imputing before the split is a problem. A former Amazon/Twitter interviewer ("Common Pitfalls in ML Interviews") flags leakage handling. Chip Huyen 7.2 Q15b, 17a–c and 18 cover leakage via random splits on temporal data and via normalization. *Source-backed.*
- **Probes:** Give examples of target leakage vs train–test contamination. Why must scalers, imputers and target encoders fit only on train folds? Duplicates across splits. Features computed with future data, e.g. "number of refunds" when predicting fraud. How do you detect leakage? (Suspiciously high score, feature importance dominated by one feature, adversarial validation.)
- **Misconceptions:** "Normalizing on all data is harmless." In practice it is often a small effect, but it is still leakage and the habit breaks with target encoding. Leakage is only about the label column. Random splits are fine for temporal data.
- **Animation:** A pipeline diagram with an arrow of information flow. A red "leak" particle travels from the test block into the scaler's mean/std, then into the model. Contrast with the Pipeline-inside-fold version. Then a timeline where a "future" feature reaches back across the prediction moment. Finally the score looks great offline and collapses in production. **Animation-worthy (information-flow).**
- **Prereqs:** ml.cross-validation, ml.feature-scaling.

### ml.gradient-descent — Gradient Descent, SGD & Mini-batch
- **Why:** alexeygrigorev (GD, SGD, normal equation), Chip Huyen 8.3 Q2, 15, 18, 25–27, amitshekhar "Optimization". It underlies everything else. *Source-backed.*
- **Probes:** Batch vs stochastic vs mini-batch. What happens when the learning rate is too high or too low, and what does the loss curve look like? Why does feature scaling speed convergence (elongated contours)? What happens at batch size = 1 and at full batch? Local minima vs saddle points. Convergence criteria.
- **Misconceptions:** SGD noise is always bad, when it can help escape sharp minima. Convex models still need a tuned learning rate. "GD finds the global minimum" holds only for convex objectives.
- **Animation:** A 2-D loss-contour plot with a ball taking gradient steps. Three runs: LR too small (crawl), good, too large (oscillate/diverge). Then elongated (unscaled) vs round (scaled) contours showing zig-zag vs a direct path. Then SGD's noisy path vs the smooth full-batch path. **Core animation; very worthy.**
- **Prereqs:** none (introduce derivative intuitively).

### ml.linear-regression — Linear Regression (OLS, Assumptions, Interpretation)
- **Why:** Chip Huyen 8.1.2 Q1 ("basic assumptions"), alexeygrigorev (assumptions, normal equation, interpreting weights), amitshekhar (R², multicollinearity). *Source-backed.*
- **Probes:** Assumptions: linearity, independent errors, homoscedasticity, (normal errors for inference only), no perfect collinearity. Closed form (XᵀX)⁻¹Xᵀy vs GD and when each is preferable (O(p³) solve). Interpreting coefficients "holding others fixed". "Is a bigger weight a more important feature?" (Only if scaled, and not with collinearity.) R² vs adjusted R². Can linear regression fit nonlinear relations? (Yes, with nonlinear basis features; "linear" refers to the parameters.)
- **Misconceptions:** The features (X) must be normally distributed. In fact the normality assumption concerns the residuals, and is needed only for exact small-sample inference. "Linear" means straight-line in x. A high R² means a good model.
- **Animation:** Scatter plot with the fitted line and squared residuals drawn as literal squares that shrink as the line rotates to OLS. Then a residual plot showing a fan shape (heteroscedasticity) and a curve (nonlinearity). Then a polynomial basis bending the fit. **Worthy.**
- **Prereqs:** ml.gradient-descent, ml.regression-metrics.

### ml.logistic-regression — Logistic Regression
- **Why:** Asked everywhere. Derivation questions such as "write NLL, derive the gradient" are a typical screen (PracHub listing, Stanford CS109 notes). alexeygrigorev asks "Is logistic regression linear? Why?" Chip Huyen 8.1.2 Q2 asks about scaling in LR. *Source-backed.*
- **Probes:** Sigmoid of a linear score; log-odds interpretation of coefficients (exp(w) = odds ratio). Why is the decision boundary linear? Derive the gradient Σ(σ(wᵀx)−y)x. What happens on separable data? (Weights diverge without regularization.) Multiclass via softmax / one-vs-rest. Effect of not scaling features.
- **Misconceptions:** Logistic regression is a regression algorithm, not a classifier. Its outputs are always well-calibrated. In fact they are reasonably calibrated when the model is well-specified and unregularized, and break with heavy regularization or resampling. "Coefficients = feature importance."
- **Animation:** 2-D points with a linear boundary. A sigmoid "ramp" surface rises across the boundary. Gradient steps rotate and translate the boundary while the log-loss counter drops. On separable data, ‖w‖ grows forever and the sigmoid sharpens to a step, until L2 caps it. **Worthy.**
- **Prereqs:** ml.gradient-descent, ml.cross-entropy-loss.

### ml.cross-entropy-loss — Log Loss / Cross-Entropy (and Why Not MSE)
- **Why:** Chip Huyen 7.3 Q20 (log loss vs MSE for LR), Q22 (show NLL = CE), Q23 (CE vs MSE for multiclass), amitshekhar (entropy, CE, logits, softmax). *Source-backed.*
- **Probes:** Derive binary CE from the Bernoulli likelihood. Why is MSE+sigmoid a poor pairing? (Non-convex in the weights for LR, and the gradient vanishes when the model is confidently wrong.) Softmax + CE gradient = p − y. Label smoothing (brief). Log loss vs accuracy as a metric.
- **Misconceptions:** CE and NLL are different losses; for one-hot/binary targets they are the same quantity. "Log loss punishes wrong predictions linearly", when it is unbounded as p→0 for the true class.
- **Animation:** Plot −log(p) for the true class next to (1−p)². Slide a predicted probability and show both penalties and their gradients. CE's gradient stays large when the prediction is confidently wrong, while MSE-through-sigmoid flattens. Then softmax bars over 3 classes as logits move. **Worthy.**
- **Prereqs:** ml.bayes-theorem (MLE intro is a chapter of this lesson; full treatment in ml.mle-and-map).

### ml.l1-l2-regularization — L1 vs L2 Regularization (and Early Stopping)
- **Why:** alexeygrigorev has a whole "Regularization" section (10 Qs). Chip Huyen 7.1 Q18 asks "why does L1 give sparsity?" Indeed/DataCamp list it as the standard follow-up to overfitting. *Source-backed.*
- **Probes:** Penalty forms; ridge closed form (XᵀX+λI)⁻¹Xᵀy. Why L1 → exact zeros: the constraint-region corners and the soft-thresholding update. Elastic net for correlated features. How do you choose λ (CV)? Why scale before regularizing? Bayesian view: L2 = Gaussian prior, L1 = Laplace prior. Weight decay; early stopping as implicit regularization.
- **Misconceptions:** "L2 makes weights zero." It shrinks them but rarely to exactly zero. L1 picks the "right" feature among correlated ones, when in practice the choice is arbitrary and unstable. Regularizing the intercept. Weight decay ≡ L2 under Adam; it is not, hence AdamW.
- **Animation:** Loss ellipses expand from the OLS point until they touch the L1 diamond (contact on an axis → w₂ = 0) vs the L2 circle (contact off-axis). Then a coefficient-path plot as λ increases: L1 paths hit zero one by one, L2 paths decay smoothly. **Classic and highly animation-worthy.**
- **Prereqs:** ml.linear-regression, ml.bias-variance-tradeoff.

### ml.precision-recall-f1 — Confusion Matrix, Precision, Recall, F1
- **Why:** Chip Huyen 7.3 Q13–19 (the 99.99%-accuracy cancer-detector claim, computing P/R/F1, F1 under a 99/1 split). alexeygrigorev (accuracy, confusion table, P/R/F1). Exponent sample: "when is accuracy a bad metric?". *Source-backed.*
- **Probes:** Compute P, R and F1 from a matrix. Which matters for spam vs cancer screening? The accuracy paradox. Macro vs micro vs weighted F1 for multiclass. F-beta. Type I/II errors mapped to FP/FN. Specificity.
- **Misconceptions:** Confusing precision and recall denominators. F1 symmetrically weighs P and R "so it's always right", when it ignores TN and fixes β = 1 arbitrarily. Treating micro-F1 in single-label multiclass as different from accuracy; they are equal.
- **Animation:** A dot grid of positives and negatives with a 2×2 matrix that fills as each dot is classified. Precision and recall are highlighted as row vs column fractions. Then the "always predict negative" model on 99/1 data: accuracy 99%, recall 0. **Worthy (and a prerequisite to the threshold sweep).**
- **Prereqs:** none.

### ml.roc-and-pr-curves — Thresholds, ROC-AUC vs PR-AUC
- **Why:** alexeygrigorev has 7 Qs on ROC/AUC/PR, including "when is AU-PR better than AU-ROC?". Prep sites list "how would you pick a threshold?" as a common probe, and Kiwidamien and Prepfully cover the same ground. *Source-backed.*
- **Probes:** Construct ROC by sweeping the threshold. AUC = P(a random positive is scored above a random negative), i.e. the Mann-Whitney statistic. Why is ROC "insensitive to class balance" and why can that hide problems? (With 1:1000 imbalance, a small FPR is many FPs.) PR-AUC baseline = prevalence. How do you pick an operating threshold? (Cost matrix, recall floor, capacity.) AUC is threshold-free and ranking-only.
- **Misconceptions:** The default 0.5 threshold is special. AUC 0.5 is the worst possible, when 0 is perfectly inverted. "AUC measures calibration." A high ROC-AUC means a good model under heavy imbalance.
- **Animation:** Two overlapping score distributions (neg/pos) with a draggable threshold line. As it slides, the confusion matrix updates live and a point traces out the ROC curve and the PR curve simultaneously. Then increase imbalance 10×: ROC barely moves, PR collapses. **Flagship animation for the domain.**
- **Prereqs:** ml.precision-recall-f1.

### ml.class-imbalance — Handling Imbalanced Classes
- **Why:** Chip Huyen 7.2 Q14a–c and 15a (an oversampled model failing in production). The r/datascience interviewer post said few candidates understood class imbalance. Prep pages (PracHub, Codemia) list it as a common question. *Source-backed.*
- **Probes:** Which metrics (PR-AUC, recall at a fixed precision)? Class weights vs over/under-sampling vs SMOTE vs threshold moving. Why resampling distorts predicted probabilities, and how to correct them (prior shift adjustment / recalibration). Resample *only* the training folds. When to just collect more positives.
- **Misconceptions:** Imbalance itself is the problem; often it is too few positives plus a wrong metric or threshold. SMOTE as a universal fix; it is often no better than class weights for strong learners, and it is leaky if applied before CV. Balanced test sets.
- **Animation:** A 2-D scatter with a 1:50 ratio and a boundary that hugs the minority. Apply class weight, so minority dots grow in "mass" and the boundary shifts. Then oversampling inside the train fold only. Then the probability histogram shifts and is recalibrated back. **Worthy.**
- **Prereqs:** ml.roc-and-pr-curves, ml.cross-validation.

### ml.regression-metrics — MSE, RMSE, MAE, R² (and Huber)
- **Why:** alexeygrigorev (MSE/RMSE), Chip Huyen 7.3 Q21 (RMSE vs MAE) and Q28 (stock-metric choice), amitshekhar "MAE vs MSE vs RMSE". *Source-backed.*
- **Probes:** MSE is minimized by the conditional mean, MAE by the conditional median. Outlier sensitivity. RMSE units. R² can be negative on test data. MAPE pitfalls (near-zero targets, asymmetry). Huber as a compromise. Log-transform skewed targets (prices); then you are predicting a geometric mean.
- **Misconceptions:** R² ∈ [0,1] always; out-of-sample it can be negative. RMSE ≥ MAE is said to "mean worse", but they measure different things.
- **Animation:** Slide a constant prediction along a 1-D dataset with one outlier. The MSE curve bottoms at the mean and the MAE curve at the median. The outlier drags the MSE optimum. Overlay the Huber transition at δ. **Worthy but short (4–6 min).**
- **Prereqs:** none.

### ml.decision-trees — Decision Trees (Splits, Impurity, Pruning)
- **Why:** alexeygrigorev "Decision trees" (6 Qs), amitshekhar (splits, categorical handling). It is foundational to RF and GBDT, which dominate tabular interviews. *Source-backed.*
- **Probes:** How is a split chosen? (Greedy search over features and thresholds, Gini or entropy for classification, variance reduction for regression.) Why greedy? (Optimal tree learning is NP-hard.) Hyperparameters: max_depth, min_samples_leaf. Pruning (cost-complexity). Why no scaling is needed. Axis-aligned boundaries. High variance of single trees. How missing values and categoricals are handled (implementation-dependent).
- **Misconceptions:** "Entropy vs Gini matters a lot"; it rarely does. Trees extrapolate; they predict piecewise constants and cannot extrapolate beyond the training range. Trees are invariant to everything; they are invariant to monotone transforms of features, not to rotations.
- **Animation:** A 2-D scatter. Scan a candidate threshold across x₁, plot impurity decrease vs threshold, pick the max, and draw an axis-aligned cut. Recurse to build the tree diagram alongside the partitioned plane. Then a too-deep tree carving islands around noise points. **Highly worthy.**
- **Prereqs:** ml.bias-variance-tradeoff, ml.entropy-and-kl-divergence (light; can inline entropy).

### ml.random-forest — Bagging & Random Forests
- **Why:** alexeygrigorev "Random forest" (9 Qs). Chip Huyen 8.1.2 Q8 (bagging vs boosting) and 7.1 Q17 (why ensembling helps). An Amazon phone screen on Blind asked "boosting vs bagging". *Source-backed.*
- **Probes:** Bootstrap + averaging reduces variance. Why randomize features? (To decorrelate trees: the variance of an average of B trees with pairwise correlation ρ is ρσ² + (1−ρ)σ²/B.) OOB error. Do more trees overfit? (No, but the returns diminish.) Parallelizable. Behavior with correlated features (importance gets split between them). Default max_features ≈ √p for classification (sklearn RandomForestClassifier; the regressor default differs, so note the library convention).
- **Misconceptions:** Adding trees causes overfitting. RF reduces bias. Impurity importance is reliable; it is biased toward high-cardinality features and is computed on training data (see ml.feature-importance).
- **Animation:** Draw 3–5 bootstrap samples (dots duplicate or vanish), grow a jagged tree on each, and overlay the boundaries. Averaging smooths into a stable boundary. A ρ slider shows the variance-floor formula. OOB dots light up per tree. **Worthy.**
- **Prereqs:** ml.decision-trees.

### ml.gradient-boosting — Gradient Boosting (GBDT)
- **Why:** alexeygrigorev "Gradient boosting" (8 Qs, including tuning XGBoost/LightGBM and the number of trees). Chip Huyen 8.1.2 Q13. Glassdoor ("How does gradient boosting work?", "Explain XGBoost"). It dominates tabular ML in practice. *Source-backed.*
- **Probes:** Sequentially fit trees to the negative gradient (pseudo-residuals); these equal the residuals for squared loss. Learning rate (shrinkage) × number of trees trade-off. Early stopping on validation. Shallow trees (depth 3–8). Subsampling (stochastic GB). RF vs GBDT: variance vs bias reduction, sensitivity to label noise, tuning burden, parallelism (within-tree only).
- **Misconceptions:** "Boosting fits residuals" only for MSE; in general it fits the gradient of an arbitrary loss. More trees are always better, when it does overfit without early stopping. Boosting can't be parallelized at all; split-finding within a tree can.
- **Animation:** 1-D regression. Start from the mean prediction, plot residuals as vertical bars, fit a stump to the residuals, and add η × stump to the ensemble curve. Repeat ~8 rounds while the curve hugs the data and the residual bars shrink. Then train/val loss vs rounds with an early-stopping marker. Then a side-by-side RF (parallel) vs GBDT (sequential) diagram. **Flagship-worthy.**
- **Prereqs:** ml.decision-trees, ml.gradient-descent.

### ml.feature-scaling — Feature Scaling & Normalization
- **Why:** Chip Huyen 8.1.2 Q2 and Q11 (LR, kernel methods), alexeygrigorev ("when do we need normalization for linear models?"), and Indeed's list. *Source-backed.*
- **Probes:** Which models care (kNN, SVM-RBF, k-means, PCA, regularized linear, GD-trained NNs) vs which don't (trees and tree ensembles). Standardization vs min-max vs robust scaling. Log transforms for skew. Fit the scaler on train only.
- **Misconceptions:** "Always scale." It is unnecessary for trees and harmless but pointless there. Scaling changes unregularized OLS predictions; it doesn't, only the coefficients. Min-max is robust to outliers; it is the opposite.
- **Animation:** Two features (age in years, income in dollars). A kNN neighborhood circle is squashed into a sliver, so neighbor sets change after standardizing. Reuse the gradient-descent contour stretch. A tree split is unchanged. **Moderately worthy; could be ~5 min.**
- **Prereqs:** ml.gradient-descent.

### ml.categorical-encoding — Encoding Categorical Features (One-hot, Target, Hashing)
- **Why:** alexeygrigorev ("what do we do with categorical variables?", "why one-hot?"), amitshekhar (target and k-fold target encoding), and Chip Huyen 7.2 Q19. *Source-backed.*
- **Probes:** One-hot and the dummy-variable trap (in unregularized linear models with an intercept). High cardinality → target encoding with out-of-fold or smoothing, hashing, learned embeddings. Ordinal encoding is fine for trees, misleading for linear models. Unseen categories at serving time.
- **Misconceptions:** Naive target encoding is leakage-free; it leaks the label without out-of-fold estimation. Label-encoding integers is fine for linear models. One-hot is always needed for trees; modern GBDTs handle categoricals natively (LightGBM, CatBoost).
- **Animation:** A category column explodes into one-hot columns. Then target encoding replaces each category with its mean label, and a rare category with 1 row gets mean = its own label (leak!). Out-of-fold encoding fixes it, plus a smoothing blend toward the global mean. **Worthy (leak visual).**
- **Prereqs:** ml.data-leakage.

### ml.backpropagation — Backpropagation & Computational Graphs
- **Why:** alexeygrigorev ("What is backprop?"), Chip Huyen 8.3 Q3 (NumPy forward/backward for a 2-layer net), amitshekhar. It is the one DL concept every breadth round touches. *Source-backed.*
- **Probes:** Chain rule on a computational graph. Why reverse mode is efficient (one backward pass for all parameters). Gradients of ReLU, sigmoid and softmax-CE. Why not initialize all weights to zero (symmetry). Vanishing/exploding gradients link.
- **Misconceptions:** Backprop is the optimizer; it computes gradients and SGD/Adam uses them. Backprop needs a scalar loss. It is "numerical differentiation"; it is exact (up to floating point).
- **Animation:** A small graph (x → linear → ReLU → linear → CE). The forward pass flows values left to right, then gradients flow right to left with local derivatives multiplying at each node. Show the zero-init symmetry: two hidden units stay identical. **Highly worthy.**
- **Prereqs:** ml.gradient-descent, ml.cross-entropy-loss.

### ml.k-means — k-Means Clustering
- **Why:** Chip Huyen 8.1.2 Q5a–d (choose k; evaluate with and without labels; predict behavior) and Q7 (vs GMM). alexeygrigorev "Clustering". amitshekhar lists it under coding as well. *Source-backed.*
- **Probes:** Lloyd's algorithm (assign/update). Its objective (within-cluster SSE) decreases monotonically, so it converges to a local optimum. k-means++ initialization. Choosing k (elbow, silhouette). Failure modes: non-spherical, unequal-size or unequal-density clusters, and outliers. Scaling sensitivity. Hard vs soft (GMM).
- **Misconceptions:** It finds the global optimum. The elbow is objective. Inertia can compare different k fairly; it always decreases with k.
- **Animation:** Iterate assign → recolor → move centroids until stable. Two runs from different initializations converge to different solutions. Then a two-moons dataset where k-means slices it wrongly (teaser for DBSCAN). **Highly worthy.**
- **Prereqs:** ml.feature-scaling.

### ml.pca — Principal Component Analysis
- **Why:** alexeygrigorev (dimensionality reduction, SVD), Chip Huyen 5.1.3, amitshekhar (PCA, eigenvectors), and Glassdoor MLE ("XGB, Gradient Boosting, PCA, Feature Correlation"). *Source-backed.*
- **Probes:** Directions of maximum variance = eigenvectors of the covariance matrix (or right singular vectors of the centered X). Explained-variance ratio and choosing k. Must center; usually standardize. PCA vs feature selection. Linear only; not good for class separation (vs LDA). Is PCA before a tree model useful? (Often harmful to interpretability.)
- **Misconceptions:** The PCs are the "most predictive" directions; they are the highest-*variance* directions, not label-aware. PCA is scale-invariant. It reduces overfitting automatically.
- **Animation:** Rotate a candidate axis through a 2-D elliptical cloud, with the projected variance plotted as the angle sweeps. The max occurs at PC1, then the orthogonal PC2. Project points onto PC1 (1-D shadow) and show reconstruction error. Scree plot. **Highly worthy.**
- **Prereqs:** ml.feature-scaling.

### ml.hypothesis-testing — Hypothesis Testing, p-values & Error Types
- **Why:** Chip Huyen 5.2.2 Q11–12 (fair coin, distribution of p-values, caveats) and Q17 (spurious correlations). amitshekhar (Type I/II, p-values, significance). Indeed (Type I vs II). *Source-backed*, especially for DS roles.
- **Probes:** Define a p-value precisely. Type I/II errors, α, and power. One- vs two-sided tests. The distribution of p-values under H₀ (uniform). Multiple comparisons. Statistical vs practical significance. Choosing a t-test vs z-test vs chi-square.
- **Misconceptions:** A p-value is P(H₀ true | data). p > 0.05 "proves" H₀. A smaller p means a bigger effect.
- **Animation:** Null distribution of a test statistic with the observed value marked. Shade the tail = p-value. Overlay the alternative distribution, shade β, and slide n to show power growing as the distributions narrow. Then simulate 20 null tests: about one is "significant". **Worthy.**
- **Prereqs:** ml.central-limit-theorem (can teach jointly).

### ml.bayes-theorem — Bayes' Theorem & Base Rates
- **Why:** amitshekhar (Bayes' theorem), Chip Huyen 5.2.1 (probability questions are mostly Bayes/conditional), and the classic "rare disease, 99% accurate test" question. Bayes also underpins Naive Bayes and MAP. *Judgment + source-backed.* **[judgment → confirmed]** (base-rate neglect is a staple, and the lesson is short.)
- **Probes:** The disease-test posterior, which is usually low because of the base rate. Prior, likelihood, posterior and evidence. Link to precision: precision is P(y = 1 | ŷ = 1) and depends on prevalence.
- **Misconceptions:** Base-rate neglect; confusing P(A|B) with P(B|A).
- **Animation:** A population of 10,000 icons. Highlight the prevalence, then test positives among sick and healthy. Zoom into the positive group to reveal that most are healthy. Slide the prevalence to see the posterior change. **Worthy (natural-frequency visual).**
- **Prereqs:** none.

---

## 3. Tier 2 — Strong (20)

### ml.missing-data-and-outliers — Missing Values & Outliers
- **Why:** Chip Huyen 7.2 Q10, 12a–b. An Amazon breadth screen on Blind asked "how to deal with missing/dirty data". amitshekhar lists it, and Exponent top Qs include missing data. *Source-backed.*
- **Probes:** MCAR/MAR/MNAR. Mean/median imputation vs model-based. Missingness-indicator features. Fit the imputer on train only. Native NaN handling in GBDTs (learned default direction). Outlier detection (IQR, z-score, isolation forest); remove vs cap vs robust loss.
- **Misconceptions:** Dropping rows is neutral, when it can create selection bias. Mean imputation preserves the distribution; it shrinks variance.
- **Animation:** Moderate. A scatter with holes; show imputation collapsing variance; XGBoost's default-direction routing. Could be text + question for most of it.
- **Prereqs:** ml.data-leakage.

### ml.hyperparameter-tuning — Hyperparameter Tuning (Grid, Random, Bayesian)
- **Why:** alexeygrigorev "Parameter tuning" (grid vs random); amitshekhar (Bayesian optimization, TPE); Chip Huyen 7.1 Q10–12.
- **Probes:** Parameters vs hyperparameters. Why random search beats grid when few dimensions matter (Bergstra & Bengio 2012). Log-scale ranges for the learning rate and λ. Tune on validation, report on test or nested CV. Early stopping as a tuning shortcut.
- **Misconceptions:** Grid is more thorough. Tuning on the test set.
- **Animation:** Yes, short. A 2-D grid vs random points over a heatmap where only one axis matters: grid tests 3 distinct values of the important axis, random tests 9.
- **Prereqs:** ml.cross-validation.

### ml.knn — k-Nearest Neighbors
- **Why:** Chip Huyen 8.1.2 Q6a–c (k and bias/variance), amitshekhar (KNN; coding from scratch).
- **Probes:** Small k → high variance; large k → high bias. Distance metric and scaling. Curse of dimensionality. Lazy learning with O(n) prediction cost; approximate nearest-neighbor (ANN) indexes.
- **Misconceptions:** kNN has no hyperparameters / no training; the "training" is storing the data.
- **Animation:** A boundary that morphs from jagged (k = 1) to smooth (k = 25) as k slides. Worthy and short.
- **Prereqs:** ml.feature-scaling, ml.bias-variance-tradeoff.

### ml.svm-and-kernels — Support Vector Machines & the Kernel Trick
- **Why:** Chip Huyen 8.1.2 Q11 and 14a–d, amitshekhar (SVM, kernel trick), Exponent guide lists SVMs. Asked less than it used to be, but still common in breadth rounds. **[judgment → confirmed]** Tier 2 (asked less than before; keep margin/kernel intuition, skip the dual derivation).
- **Probes:** Max-margin, support vectors, hinge loss, soft margin C. Kernel trick: inner products in feature space without computing φ. RBF γ and overfitting. Scaling needed. Why SVMs went out of favor for big data (O(n²)–O(n³) kernel training).
- **Misconceptions:** Kernels are only for SVMs. Large C = more regularization; it is the opposite. SVM outputs are probabilities; they need Platt scaling.
- **Animation:** Yes. Margin "street" widening to the support vectors; then 1-D points that are not separable lifted into 2-D via x → (x, x²) and becoming separable. Highly visual.
- **Prereqs:** ml.logistic-regression, ml.l1-l2-regularization.

### ml.naive-bayes — Naive Bayes
- **Why:** Chip Huyen 8.1.2 Q12a–b (why "naive", worked tweet example), amitshekhar. A text-classification baseline.
- **Probes:** The conditional-independence assumption. Laplace smoothing (the zero-count problem). Log-space computation. Why it ranks well yet calibrates poorly (overconfident).
- **Misconceptions:** It requires independent features overall; the assumption is independence *given the class*.
- **Animation:** Light. Multiply per-word likelihood bars; a zero count kills the product, and smoothing fixes it. Could be 5 min or question-only.
- **Prereqs:** ml.bayes-theorem.

### ml.optimizers — Momentum, RMSProp, Adam & Learning-Rate Schedules
- **Why:** alexeygrigorev (Adam vs SGD, LR schedules), Chip Huyen 8.3 Q19, 23–24, 28–30 (warmup, decay, Adagrad for sparse gradients, Adam vs SGD generalization), amitshekhar.
- **Probes:** What momentum does in ravines. Per-parameter adaptive rates. Adam's bias correction. AdamW (decoupled weight decay, Loshchilov & Hutter). Warmup and cosine/step decay. When SGD+momentum generalizes better (an empirical, contested claim; put it in notes).
- **Misconceptions:** Adam needs no LR tuning. L2 penalty in the loss = weight decay under Adam.
- **Animation:** Yes. The same ravine contour from ml.gradient-descent, with SGD zig-zagging, momentum overshooting then settling, and Adam taking normalized steps. Reuse primitives.
- **Prereqs:** ml.gradient-descent.

### ml.vanishing-gradients-and-activations — Activations, Vanishing/Exploding Gradients & Initialization
- **Why:** alexeygrigorev (sigmoid problems, ReLU, zero init), Chip Huyen 8.3 Q5–11, 35, 38–40 (dead neurons).
- **Probes:** Sigmoid's max derivative is 0.25, so products shrink over depth. ReLU; dying ReLU; leaky ReLU/GELU. Xavier/He init rationale (variance preservation). Gradient clipping for exploding gradients. Residual connections (brief).
- **Misconceptions:** ReLU fully solves vanishing gradients. ReLU is non-differentiable "so it can't be used"; a subgradient is used at 0.
- **Animation:** Yes. Gradient magnitude bars shrinking layer by layer with sigmoid vs staying level with ReLU + He init.
- **Prereqs:** ml.backpropagation.

### ml.dropout-and-batchnorm — Dropout & Batch Normalization
- **Why:** alexeygrigorev (dropout), amitshekhar (dropout effects, batch norm), Chip Huyen 8.3 Q4, 20 (BN vs LN).
- **Probes:** Dropout as an implicit ensemble; inverted-dropout scaling at train time; off at eval. BN: train vs eval statistics (running mean/var), small-batch problems, interaction with dropout. LayerNorm in brief (its transformer use belongs to genai).
- **Misconceptions:** BN works because it fixes "internal covariate shift"; this was disputed by Santurkar et al. 2018, so give the smoothing explanation in notes. Forgetting model.eval().
- **Animation:** Moderate. Neurons blinking off per mini-batch; activation histograms before and after BN. Could be one 8-min lesson.
- **Prereqs:** ml.backpropagation, ml.l1-l2-regularization.

### ml.multicollinearity — Multicollinearity & Correlated Features
- **Why:** alexeygrigorev ("z = x + y", "z = x + y + noise"), Chip Huyen 5.2.2 Q13a, amitshekhar (multicollinearity checks), alexeygrigorev RF ("correlated features").
- **Probes:** Unstable coefficients and inflated SEs while predictions stay fine. VIF. Ridge stabilizes. Effect on tree importance (credit gets split).
- **Misconceptions:** Multicollinearity hurts predictive accuracy; it mainly hurts interpretation and inference.
- **Animation:** Yes, short. A flat valley in loss space when x₁ ≈ x₂, so many (w₁, w₂) are equally good; the ridge penalty turns the valley into a bowl.
- **Prereqs:** ml.linear-regression, ml.l1-l2-regularization.

### ml.feature-importance — Feature Importance (Impurity, Permutation, SHAP)
- **Why:** alexeygrigorev (feature importance in GBDT, continuous vs discrete differences). PracHub's XGBoost guide lists "feature-importance pitfalls". amitshekhar (explainability). *Source-backed.*
- **Probes:** Bias of impurity (MDI) importance toward high-cardinality/continuous features, and why it is computed on training data. Permutation importance on held-out data and its correlated-feature caveat. SHAP: additive attributions from Shapley values. Importance ≠ causality.
- **Misconceptions:** Coefficient magnitude = importance. SHAP is causal.
- **Animation:** Moderate. Shuffle one column and watch the score drop; a SHAP waterfall bar building to the prediction.
- **Prereqs:** ml.random-forest, ml.gradient-boosting.

### ml.probability-calibration — Probability Calibration
- **Why:** PracHub's XGBoost probes include calibration; a dev.to evaluation post and Chip Huyen-adjacent "log loss vs accuracy" questions. It matters for ads, fraud and risk. **[judgment → confirmed]** Tier 2 (fintech/ads/risk roles at Indian product companies probe it).
- **Probes:** Reliability diagrams. Platt (sigmoid) vs isotonic. Which models are miscalibrated (SVM, NB, boosted trees, resampled training). Brier score mixes calibration and discrimination. Calibrate on a held-out set.
- **Misconceptions:** AUC measures calibration (it is invariant to monotone transforms). Higher accuracy → better calibration.
- **Animation:** Yes. Bin predictions to build a reliability curve below or above the diagonal; isotonic snaps it to the diagonal while the ROC curve stays identical.
- **Prereqs:** ml.roc-and-pr-curves, ml.cross-entropy-loss.

### ml.xgboost-internals — XGBoost/LightGBM Internals & Tuning
- **Why:** alexeygrigorev ("tune XGBoost/LightGBM", parallelism), amitshekhar (XGBoost hyperparameters), Glassdoor ("explain XGBoost"); PracHub says interviewers probe "beyond .fit()". *Source-backed.*
- **Probes:** Second-order Taylor objective; leaf weight w* = −G/(H+λ); split gain with γ penalty; histogram binning; sparsity-aware default directions; LightGBM leaf-wise growth and GOSS; column/row subsampling. Tuning order: LR + early stopping → depth/leaves → min_child_weight → subsampling → regularization.
- **Misconceptions:** XGBoost is a different algorithm from GBDT; it is a regularized, optimized implementation.
- **Animation:** Partly. A histogram-binned split search; the gain formula filling in G and H sums. Much can be text.
- **Prereqs:** ml.gradient-boosting.

### ml.cnn-basics — Convolutional Nets: Convolution, Pooling, Receptive Field & Transfer Learning
- **Why:** Added in review. Standard in Indian DS/MLE breadth rounds ("why convolution instead of dense layers?", "what does a filter learn?", "how would you fine-tune a pretrained ResNet on 5k images?"). amitshekhar and alirezadir DL sections cover it; genai.md leaves it to this domain. *[judgment → added: coverage gap]*
- **Probes:** Weight sharing and locality (parameter count vs a dense layer); stride, padding, output-size formula; pooling; receptive field growth with depth; translation equivariance vs invariance; 1×1 convolutions; transfer learning (freeze backbone, fine-tune with lower LR); data augmentation; BN placement (see ml.dropout-and-batchnorm).
- **Misconceptions:** CNNs are invariant to translation (convolution is equivariant; pooling adds approximate invariance). Pooling is required. More depth always helps (residual connections exist because it doesn't).
- **Animation:** A 3×3 kernel slides over an image, filling the feature map; stack layers and show the receptive field growing; then a parameter-count comparison (dense vs conv). **Worthy.**
- **Prereqs:** ml.backpropagation, ml.vanishing-gradients-and-activations.

### ml.rnn-lstm-basics — Sequence Models: RNN, Vanishing Gradients Through Time, LSTM/GRU
- **Why:** Added in review. genai.md explicitly assigns RNN/LSTM history to this domain; still asked in Indian DS/NLP/time-series screens ("why LSTM over RNN?", "why did transformers replace RNNs?"). Keep it short; the transformer comparison is one closing chapter. *[judgment → added: coverage gap]*
- **Probes:** Hidden-state recurrence; backprop through time; why gradients vanish/explode over long sequences; LSTM gates (forget/input/output) and the cell state as an additive highway; GRU as a simplification; why RNNs can't parallelise over time; gradient clipping.
- **Misconceptions:** LSTMs eliminate vanishing gradients entirely (they mitigate). Gates are hard switches (they are soft sigmoids).
- **Animation:** An unrolled RNN with a gradient signal shrinking step by step; then an LSTM cell where the cell state carries information along a nearly unchanged path while gates open and close. **Worthy, one ~8 min lesson.**
- **Prereqs:** ml.backpropagation, ml.vanishing-gradients-and-activations.

### ml.mle-and-map — Maximum Likelihood & MAP Estimation
- **Why:** amitshekhar ("MLE vs MAP", "Bayesian vs frequentist"), Chip Huyen 7.3 Q22 and 26–27, and the logistic-regression derivation screens. It ties losses to probability: MSE ⇔ Gaussian noise, CE ⇔ Bernoulli. *Source-backed.* **[Moved Tier 1 → Tier 2: derivation-heavy; the MLE ⇔ cross-entropy link is taught as a chapter inside ml.cross-entropy-loss.]**
- **Probes:** Derive the MLE of a coin's p. Show that least squares = MLE under Gaussian noise. MAP = MLE + log-prior → regularization. When do MAP and MLE coincide? (Uniform prior; large n.) Why maximize the log-likelihood?
- **Misconceptions:** MAP gives a distribution; it gives a point (the posterior mode). MLE is unbiased; the MLE of a Gaussian's variance is biased (divides by n).
- **Animation:** Coin flips accumulate while the likelihood curve over p sharpens and its peak tracks the sample frequency. Add a Beta prior curve; the posterior shifts and the MAP peak moves between the prior and the data, converging to the MLE as n grows. Then a "Gaussian noise ⇒ squared error" reveal. **Worthy.**
- **Prereqs:** ml.bayes-theorem.

### ml.entropy-and-kl-divergence — Entropy, Cross-Entropy & KL Divergence
- **Why:** amitshekhar (entropy, CE, KL), Chip Huyen 7.3 Q24–25 (max entropy; measuring distance between distributions).
- **Probes:** H(p) as expected surprise, maximized by the uniform distribution (log₂27 ≈ 4.75 bits). CE = H(p) + KL(p‖q). KL is asymmetric and not a metric. Information gain in trees.
- **Misconceptions:** KL is a distance.
- **Animation:** Moderate. Bars of p and q, with KL as a weighted log-ratio area; swap the arguments to show asymmetry.
- **Prereqs:** ml.cross-entropy-loss.

### ml.ranking-metrics — Ranking & Retrieval Metrics (Precision@k, MAP, NDCG, MRR)
- **Why:** alexeygrigorev "Ranking and search" (P@k, MAP@k, offline metrics); amitshekhar (recommender metrics); ranking and recommender systems are frequent in MLE system design.
- **Probes:** Position discounting in NDCG; graded relevance; MRR for one-right-answer tasks; offline vs online (CTR) mismatch.
- **Misconceptions:** AUC is the right metric for a top-10 feed.
- **Animation:** Yes, short. Reorder a ranked list and watch DCG contributions per position update.
- **Prereqs:** ml.precision-recall-f1.

### ml.ab-testing — A/B Testing for Models (Power, Sample Size, Peeking)
- **Why:** Chip Huyen 5.2.2 Q14–16; alexeygrigorev ("online evaluation of a ranking algorithm"); Exponent ("when to replace a production model"); amitshekhar. DS interviews lean heavily on this.
- **Probes:** Randomization unit. Sample size (rule of thumb n ≈ 16σ²/δ² per arm for α = 0.05, power 0.8). The peeking / optional-stopping problem. Novelty effects. Guardrail metrics. Offline-online metric gap.
- **Misconceptions:** Stopping when p < 0.05 is fine. A non-significant result means no effect.
- **Animation:** Yes. A p-value trajectory under H₀ wandering below 0.05 if you peek daily; a power curve versus n.
- **Prereqs:** ml.hypothesis-testing.

### ml.central-limit-theorem — CLT, Sampling Distributions & Confidence Intervals
- **Why:** amitshekhar (CLT, CIs, z vs t), Chip Huyen 5.2.2 Q6–7 (compute a CI; interpret it correctly) and Q10.
- **Probes:** Sampling distribution of the mean; SE = σ/√n; correct CI interpretation; when the t-distribution applies; bootstrapping as an alternative.
- **Misconceptions:** A 95% CI has a 95% chance of containing μ (frequentist: the procedure covers 95% of the time). The CLT makes the data normal.
- **Animation:** Yes. Draw repeated samples from a skewed distribution; the histogram of means becomes a bell; then 100 CIs as horizontal bars with ~5 missing μ.
- **Prereqs:** none.

### ml.distribution-shift — Distribution Shift, Training–Serving Skew & Monitoring
- **Why:** Chip Huyen 7.1 Q19–23 (why performance degrades in production; test-good/production-bad) and 7.2 Q8 (same-distribution check); amitshekhar (model drift, monitoring). A former interviewer reports silence is the most common answer to "how would you know it's broken in production?". *Source-backed.*
- **Probes:** Covariate vs label vs concept shift. Training–serving skew (feature pipeline mismatch). Detection: PSI/KS tests, adversarial validation, delayed-label monitoring. Retraining cadence. Feedback loops.
- **Misconceptions:** Drift detection on inputs tells you accuracy dropped.
- **Animation:** Moderate. Train and serve histograms sliding apart; a fixed decision boundary becoming wrong under concept shift. ML-system-design depth belongs to `system-design.`; keep this conceptual.
- **Prereqs:** ml.cross-validation.


---

## 4. Tier 3 — Niche / optional (13)

| ID | Title | Why optional | Animation? |
|---|---|---|---|
| ml.gmm-and-em | Gaussian Mixtures & EM | Chip Huyen 8.1.2 Q7 (k-means vs GMM); mostly research/DS-heavy roles | Yes: soft ellipses updating per E/M step |
| ml.dbscan | DBSCAN & Density Clustering | alexeygrigorev asks "k-means vs DBSCAN"; one niche question | Yes: core/border/noise spreading |
| ml.matrix-factorization | Collaborative Filtering & Matrix Factorization | alexeygrigorev recsys, Chip Huyen 8.1.2 Q10; overlaps system design | Partly: user×item matrix factoring into two thin matrices |
| ml.bootstrap | Bootstrap Resampling | amitshekhar; underlies bagging and CIs; small | Yes, short |
| ml.generative-vs-discriminative | Generative vs Discriminative Models | amitshekhar; mostly conceptual | Text/question-only |
| ml.isolation-forest | Anomaly Detection & Isolation Forest | amitshekhar (anomaly detection); niche | Yes: random cuts isolate outliers in fewer splits |
| ml.tsne-umap | t-SNE/UMAP for Visualization | amitshekhar (t-SNE); pitfalls: cluster sizes and distances meaningless | Partly |
| ml.multiple-testing | Multiple Comparisons (Bonferroni, BH/FDR) | Chip Huyen 5.2.2 Q17; fold into hypothesis testing if trimming | Short |
| ml.lda-linear-discriminant | Linear Discriminant Analysis | Rare in interviews; PCA contrast only | Optional |
| ml.time-series-basics | Time-Series Forecasting Basics (lags, stationarity, trees can't extrapolate) | alexeygrigorev "Time series" section; leakage part already in Tier 1 | Partly |
| ml.loss-function-zoo | Choosing a Loss: Hinge, Huber, Quantile, Focal | Demoted from Tier 2 in review: one chapter in regression-metrics / cross-entropy-loss / class-imbalance | Yes, short: overlay loss curves |
| ml.curse-of-dimensionality | Curse of Dimensionality | Demoted from Tier 2 in review: a chapter of ml.knn (distance concentration histogram) | Yes, short |
| ml.convex-optimization | Convexity & Why It Matters | Chip Huyen 5.1.4; mostly supports other lessons | Text + short visual |

---

## 5. Fluff / skip list

- **"What is ML / AI vs ML vs DL / supervised vs unsupervised"**: definition trivia. Make it `ml.q.*` recall items only, not lessons.
- **Algorithm-zoo memorization** (Apriori, association rules, ID3 vs C4.5 vs CART history, HMMs, genetic algorithms, perceptron history): rarely asked, low transfer.
- **Hyperparameter default values / library API trivia** (sklearn argument names): changes by version and isn't a concept.
- **VC dimension, PAC learning proofs**: research-scientist only; overkill for MLE/DS prep.
- **"Explain XGBoost to a 5-year-old"**: a communication drill; a question seed at most.
- **SMOTE deep-dive as its own lesson**: fold into ml.class-imbalance, with the caveat that it often doesn't beat class weights.
- **Adjusted R², Gini vs entropy, ridge vs lasso vs elastic net as separate lessons**: each is a one-line follow-up inside its parent lesson.
- **CRISP-DM / "data science lifecycle" frameworks**: process fluff.
- **Classical NLP (stemming vs lemmatization, LSI, dependency parsing)**: dated; any text features go to genai or a single Tier 3 TF-IDF question.
- **Transformers, attention, embeddings for LLMs, RLHF, diffusion, GANs**: belong to `genai.` (explicitly out of scope).
- **RL (Q-learning, policy gradients)**: appears in amitshekhar but is rare in MLE/DS loops; out of scope or a future domain.
- **MLOps tooling (feature stores, model registries, Kubeflow)**: `system-design.` / `data-engineering.` territory, not ML concepts.
- **Bayesian optimization / TPE internals**: one sentence inside ml.hyperparameter-tuning.

---

## 6. Interview question seeds (`ml.q.*`)

1. **ml.q.accuracy-99-cancer**: "A colleague reports 99.99% accuracy on X-ray cancer detection. What do you ask?" (prevalence, recall, leakage, test set provenance). Chip Huyen 7.3 Q13.
2. **ml.q.f1-always-majority**: "99/1 split, the model always predicts the majority class: compute accuracy, precision, recall and F1 for each label mapping." Chip Huyen 7.3 Q18.
3. **ml.q.why-l1-sparse**: "Explain geometrically and via the update rule why L1 produces exact zeros but L2 doesn't." Chip Huyen 7.1 Q18.
4. **ml.q.logreg-gradient**: "Derive the log-loss gradient for logistic regression; why no closed form?" PracHub/Stanford CS109.
5. **ml.q.mse-vs-logloss-classification**: "Why not train logistic regression with MSE?" Chip Huyen 7.3 Q20.
6. **ml.q.impute-before-split**: "You imputed missing values with the column mean, then split. What's wrong and how big can it get?" r/datascience interviewer post.
7. **ml.q.random-split-temporal**: "100K tweets over 24 months, shuffled 80/10/10. What's wrong?" Chip Huyen 7.2 Q18.
8. **ml.q.rf-vs-gbdt**: "Random forest vs gradient boosting: bias/variance, noise sensitivity, parallelism, tuning." alexeygrigorev; Blind Amazon screen.
9. **ml.q.more-trees-overfit**: "Does adding trees overfit a random forest? A GBDT?" (No / yes without early stopping.)
10. **ml.q.roc-vs-pr-imbalanced**: "Fraud rate 0.1%. Which curve, and why can ROC-AUC look great while the model is useless?" alexeygrigorev.
11. **ml.q.pick-threshold**: "The model outputs scores; the ops team can review 500 cases/day. How do you set the threshold?"
12. **ml.q.test-good-prod-bad**: "Great test metrics, poor production performance. List hypotheses and how you'd verify each." Chip Huyen 7.1 Q21–23.
13. **ml.q.oversample-calibration**: "You oversampled positives 10×; predicted probabilities are now too high. Why, and how do you fix it?" Chip Huyen 7.2 Q15a.
14. **ml.q.p-value-meaning**: "Interpret p = 0.03 in an A/B test. What is it NOT?" (plus peeking). Chip Huyen 5.2.2 Q12.
15. **ml.q.correlated-features-linear**: "Feature z = x + y is added to a linear model. What happens to the coefficients, predictions and interpretation? And with noise added?" alexeygrigorev.

---

## 7. Sources

Fetched and read directly:
- https://raw.githubusercontent.com/alexeygrigorev/data-science-interviews/master/theory.md — full theory question list (~160 Qs) by section; the strongest frequency signal for core topics.
- https://raw.githubusercontent.com/chiphuyen/ml-interviews-book/master/contents/8.1.2-questions.md — Chip Huyen classical-ML questions (k-means, kNN, bagging/boosting, SVM, NB, GBDT).
- https://raw.githubusercontent.com/chiphuyen/ml-interviews-book/master/contents/7.3-objective-functions,-metrics,-and-evaluation.md — metrics/loss questions (F1 under imbalance, log loss vs MSE, NLL = CE).
- https://raw.githubusercontent.com/chiphuyen/ml-interviews-book/master/contents/7.1-basics.md — ERM, L1 sparsity, ensembling, production degradation.
- https://raw.githubusercontent.com/chiphuyen/ml-interviews-book/master/contents/7.2-sampling-and-creating-training-data.md — leakage, imbalance, missing data, temporal splits.
- https://raw.githubusercontent.com/chiphuyen/ml-interviews-book/master/contents/5.2.2-stats.md — stats questions (CIs, p-values, A/B testing, multicollinearity).
- https://raw.githubusercontent.com/chiphuyen/ml-interviews-book/master/contents/8.3-training-neural-networks.md — DL training questions (LR, batch size, Adam vs SGD, BN, dead ReLU).
- https://github.com/chiphuyen/ml-interviews-book/tree/master/contents — book table of contents (chapter coverage).
- https://github.com/amitshekhariitbhu/machine-learning-interview-questions — large, current topic list across ML/DL/stats/LLM; used to separate ml vs genai scope.
- https://github.com/alirezadir/Machine-Learning-Interviews/blob/main/src/ml-fundamental.md — MLE fundamentals syllabus (classic ML vs DL vs foundation-model split).

Seen via search-result snippets only (pages not fetched; network blocked those hosts):
- https://lr.in.psf.lt/r/datascience/comments/1lhuk01/i_have_run_ds_interviews_and_wow — mirror of an r/datascience interviewer post (521 upvotes): candidates failed on imbalance, leakage (imputing before the split) and CV.
- https://rishabhmisra.github.io/common-pitfalls-in-ml-interviews/ — ex-Amazon/Twitter interviewer: candidates skip missing values, skew and leakage.
- https://www.teamblind.com/post/ml-interviews-djjrxwxw and https://www.teamblind.com/post/machine-learning-engineer-interviews-rrdgwm50 — breadth/depth/system-design loop structure; "boosting vs bagging", "missing/dirty data" asked at an Amazon screen.
- https://www.teamblind.com/post/technical-screening-for-mle-at-reddit-d22geqq4 — anecdote: XGBoost accepted, but the interviewers wanted an NN.
- https://prachub.com/resources/xgboost-vs-random-forest — XGBoost vs RF probes (noise, parallelism, missing values, calibration, importance pitfalls).
- https://prachub.com/interview-questions/derive-logistic-regression-objective-and-gradients — LR derivation as a screen question.
- https://www.tryexponent.com/courses/ml-engineer/ml-concepts-interviews/ml-concepts-rubric — rubric signals: optimization (loss choice), evaluation (metrics).
- https://www.tryexponent.com/blog/top-machine-learning-interview-questions — overfitting, missing data, accuracy pitfalls.
- https://interviewing.io/blog/becoming-an-mle-at-faang-what-you-need-to-know — ML breadth rounds have a consistent structure and coverage.
- https://clear.glassdoor.nl/Interview/ml-engineer-interview-questions-SRCH_KO0,11_IP247.htm — Glassdoor MLE: "XGB, gradient boosting, PCA, feature correlation"; "How does gradient boosting work?"
- https://web.stanford.edu/class/archive/cs/cs109/cs109.1246/lectures/25_logistic_regression.pdf — LR gradient / no closed form (accuracy check).
- https://in.indeed.com/career-advice/interviewing/machine-learning-interview-questions and https://www.datacamp.com/blog/top-machine-learning-interview-questions — generic lists confirming bias-variance, regularization, Type I/II, scaling.
- https://kiwidamien.github.io/interview-practice-with-precision-and-recall.html — precision/recall interview practice.

Method notes: 11 web searches were run before the shared per-turn search budget ran out (the target was 12–20). Several hosts (huyenchip.com, tryexponent.com, interviewing.io, prachub.com, Reddit mirrors, jsdelivr) were not reachable from this session, so the Reddit, HN and Blind evidence is secondhand via snippets. No Hacker News threads surfaced. The order within tiers, the Tier 2/3 boundary and all animation-angle judgments are expert opinion. Technical claims (AUC = Mann-Whitney, RF variance formula, XGBoost leaf weight −G/(H+λ), the disputed BN covariate-shift claim, AdamW) are standard results; uncertain or empirical points should go into step `notes` when authored.
