# Machine Learning + classic Deep Learning (prefix `ml`) — FINAL curriculum

## Audience & scope
- Serves a complete fresher (basic Python, high-school algebra) climbing to interview-ready classic ML and deep learning, plus 1-4 yr engineers facing "difference between X and Y" and "how would you debug this model" rounds.
- Math is intuition only: slope, average, probability as frequency, a gradient step, backprop on a tiny net. Five small math/stats basics concepts (M0 and `ml.hypothesis-testing`) replace the draft's `stats.*` placeholders so the domain is self-contained.
- Excluded: transformers, attention, LLMs, fine-tuning, RLHF, diffusion (genai); reinforcement learning, GANs, graph NNs, causal inference theory, recommender algorithms, time-series forecasting models, MLOps tooling.
- `content/ml/` holds only `domain.json`, so every "maps to existing" is `—`. `domain.json` softTarget (500) should be lowered to about 115.
- Question seeds: F = fresher, M = mid, S = senior. Every B and I concept has at least one F seed. Standalone "X vs Y" items are in the last section (`ml.q.<slug>`).

## Learning path
- M0 Math and stats basics: vectors, slope, probability, mean/variance/normal — only what later ML concepts lean on.
- M1 What is ML: what learning means, vocabulary, problem types, the project workflow.
- M2 Data and the evaluation setup: loss, train/validation/test, data quality, sampling.
- M3 Generalization: overfitting, underfitting, bias vs variance, regularization intuition.
- M4 Evaluation metrics: accuracy, confusion matrix, precision/recall/F1, threshold, ROC/AUC, regression metrics.
- M5 Linear models and gradient descent: linear and logistic regression, gradient descent, log loss, softmax, L1/L2.
- M6 Trees and ensembles: decision trees, bagging, random forest, boosting.
- M7 Other classic models: kNN, Bayes, naive Bayes, SVM.
- M8 Unsupervised learning: clustering, PCA, anomaly detection.
- M9 Feature engineering and data preparation: missing values, encoding, scaling, leakage.
- M10 Model selection and pitfalls: cross-validation, tuning, imbalance, debugging.
- M11 Neural networks: neuron, layers, activations, backprop, training loop.
- M12 Training deep networks: optimizers, schedules, dropout, normalization, debugging.
- M13 Convolutional networks: convolution, pooling, architectures, transfer learning.
- M14 Sequences: RNN, vanishing gradients, LSTM/GRU, embeddings (stops at the attention boundary).
- M15 Experimentation: hypothesis tests and A/B testing.
- M16 ML in practice: serving, drift.

## Concepts

### M0 Math and stats basics
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.vectors-and-dot-product | Vectors and the dot product | B | — | yes | (F) What is a vector and what does a dot product measure? (F) Why do ML models treat data as vectors? | — | Arrows on a 2D grid for house features; dot product shown as projection and a running sum of products [S] |
| ml.matrices-and-matmul | Matrices and matrix multiplication | B | ml.vectors-and-dot-product | yes | (F) What is a matrix and how do you multiply two? (F) Why must the shapes match? | — | A grid of numbers: rows slide over columns, each output cell fills as a dot product; shapes highlight matching inner sizes [M] |
| ml.slope-and-derivative | Slope, derivative and gradient | B | — | yes | (F) What is a derivative in plain words? (F) What is a gradient? | — | A point slides along a curve with a tangent line whose steepness reads out as the derivative; arrow shows the gradient in 2D [M] |
| ml.probability-basics | Probability basics | B | — | yes | (F) What is probability? (F) Independent vs mutually exclusive events? (F) What is conditional probability? | — | Dice and coin tosses tally into frequency bars converging to probabilities; Venn overlap shows independent vs exclusive [M] |
| ml.mean-variance-normal | Mean, variance and the normal distribution | B | — | yes | (F) Mean vs median: which is robust to outliers? (F) What are variance and standard deviation? (F) What is a normal distribution? | — | Dots on a number line: mean marker, spread bracket for variance, then a histogram morphing into a bell curve with an outlier tugging the mean [M] |

### M1 What is ML
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.what-is-ml | What is machine learning | B | — | yes | (F) What is ML and how does it differ from traditional programming? | — | Side by side: hand-written if-rules fail on new emails while a model fed examples adapts [S] |
| ml.model-parameters | A model, its parameters and "learning" | B | ml.what-is-ml | yes | (F) What does it mean for a model to "learn"? (F) Parameter vs hyperparameter? | — | A line with two knobs (slope, intercept); turning knobs moves the line toward the dots, showing "learning" as knob-tuning [S] |
| ml.hyperparameters | Parameters vs hyperparameters | B | ml.model-parameters | yes | (F) Parameter vs hyperparameter? (F) Give three hyperparameters. | — | Knobs on the outside of a machine (set by you) vs dials inside that the training run turns automatically [S] |
| ml.supervised-learning | Supervised learning | B | ml.what-is-ml | yes | (F) Supervised vs unsupervised learning? (F) Give an example of each. | — | Labelled example cards feed a learner, then an unlabelled card gets a predicted label [S] |
| ml.unsupervised-learning | Unsupervised learning | B | ml.what-is-ml | yes | (F) What is unsupervised learning and where is it used? | — | Unlabelled dots self-organise into groups with no answer key, contrasted against labelled ones [S] |
| ml.regression-vs-classification | Regression vs classification | B | ml.supervised-learning | yes | (F) Difference between regression and classification? (F) Is predicting house price classification? | — | Same house data twice: output slider (price) vs output buckets (cheap/expensive) [S] |
| ml.features-and-labels | Features, labels and examples | B | ml.supervised-learning | yes | (F) What are features and labels? (F) What is one row of a dataset? | — | A dataset table where columns light up as features, one column as label, one row as an example [S] |
| ml.ml-workflow | The ML project workflow, with a baseline first | B | ml.features-and-labels | yes | (F) Walk me through the steps of an ML project. (F) Why start with a simple baseline? | — | A conveyor of stages (frame, data, baseline, train, evaluate, deploy, monitor) with a simple baseline score as the bar to beat [M] |
| ml.baseline-model | Baselines and sanity checks | B | ml.ml-workflow | yes | (F) Why start with a simple baseline? (F) What is a sensible baseline for classification? | — | A fancy model scores 92% next to a dumb "always predict majority" baseline at 90%, exposing how little was gained [S] |
| ml.correlation-vs-causation | Correlation vs causation | I | ml.features-and-labels | yes | (F) Correlation vs causation; give an example where they differ. | — | Ice-cream sales and drownings rise together; a hidden "summer" node appears and the arrows redraw [S] |

### M2 Data and the evaluation setup
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.train-test-split | Train/test split | B | ml.features-and-labels | yes | (F) Why do we split data into train and test? (F) What is a test set for? | — | A deck of cards cut into a study pile and a sealed exam pile; the model is graded only on the sealed pile [S] |
| ml.validation-set | Training, validation and test sets | B | ml.train-test-split | yes | (F) Difference between validation and test set? | — | Three bins (train, validation, test): tuning runs peek at validation while the test bin stays locked until the end [S] |
| ml.stratified-split | Stratified splitting | I | ml.train-test-split | yes | (F) Why stratify a train/test split? | — | A 5% positive class: a random split can leave one fold with none, a stratified split keeps every fold at 5% [S] |
| ml.loss-function | Loss function | B | ml.model-parameters | yes | (F) What is a loss function? (F) Loss function vs metric? | — | Predictions vs truth with vertical error bars; bars sum into one loss number that shrinks as the line improves [S] |
| ml.outliers-and-noise | Data quality: noise, outliers, bad labels | B | ml.features-and-labels, ml.mean-variance-normal | yes | (F) What is an outlier and how do you handle it? (F) What if some labels are wrong? | — | Scatter plot where one far-off point drags the fitted line; flagging, capping or removing it snaps the line back [S] |
| ml.outlier-handling | Outlier detection and treatment | I | ml.outliers-and-noise | yes | (F) How do you detect and handle outliers? (M) When should you keep an outlier? | — | Box plot and z-score ruler mark outliers; options (cap, drop, transform) applied one at a time with before/after fit [M] |
| ml.sampling-and-bias | Sampling, selection bias and fairness | I | ml.train-test-split | yes | (F) What is sampling bias? (M) Training data is not representative of production; what happens? (M) How can a model be unfair? | — | Surveying only people at a gym: the sample colours skew vs the population, then the model errs on the missing group [S] |
| ml.fairness-basics | Fairness and bias in ML systems | I | ml.sampling-and-bias | yes | (F) How can an ML model be biased? (M) Where does the bias come from? | — | Two groups pass through the same model; error rates are tallied per group and one group visibly gets more false rejections [M] |
| ml.iid-assumption | The i.i.d. assumption and time-aware splits | I | ml.train-test-split | yes | (F) Why not shuffle time-series data before splitting? (M) How would you split time-series data? | — | Shuffled split leaks the future into training on a time line; a cut-off date split keeps the past before the future [S] |
| ml.curse-of-dimensionality | Curse of dimensionality | I | ml.features-and-labels | yes | (F) What is the curse of dimensionality? (M) Why does adding features hurt with little data? | — | Points in 1D, 2D, 3D: the same 10 points become sparse as dimensions are added and distances converge [M] |

### M3 Generalization
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.overfitting | Overfitting | B | ml.train-test-split, ml.loss-function | yes | (F) What is overfitting and how do you detect it? (F) How do you prevent it? | — | A curve through noisy dots wiggles to hit every point; train error falls while test error rises on a twin chart [M] |
| ml.underfitting | Underfitting | B | ml.overfitting | yes | (F) Overfitting vs underfitting? | — | A straight line through clearly curved data with big residuals, compared with a good fit [S] |
| ml.model-complexity | Model complexity and capacity | B | ml.underfitting | yes | (F) How does model complexity affect error? (F) What does capacity mean? | — | A capacity slider (polynomial degree) bends the curve; train and test error plotted as it moves [S] |
| ml.bias-variance | Bias, variance and model complexity | B | ml.underfitting, ml.overfitting | yes | (F) Explain the bias-variance tradeoff. (F) High bias vs high variance symptoms? (F) How does model complexity affect error? | — | Dartboard grid (low/high bias x low/high variance) plus a U-shaped total-error curve vs complexity [M] |
| ml.learning-curves | Reading learning curves | I | ml.bias-variance | yes | (F) What does a gap between train and validation error mean? (M) Would more data help here? | — | Train and validation error curves plotted against dataset size; the gap and plateau diagnose the problem [M] |
| ml.regularization-intuition | Regularization: why penalize complexity | B | ml.overfitting | yes | (F) What is regularization and why is it used? | — | A wiggly fit is pulled smoother as a penalty spring on the weights tightens [S] |
| ml.early-stopping | Early stopping | I | ml.overfitting | yes | (F) What is early stopping? | — | Training and validation loss lines run; a marker freezes at the validation minimum and training halts [S] |

### M4 Evaluation metrics
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.accuracy | Accuracy and when it misleads | B | ml.regression-vs-classification | yes | (F) Why is accuracy a bad metric for imbalanced data? (F) 99% accuracy with 1% positives: good model? | — | 1000 patients, 10 sick: a model that says "healthy" for all scores 99% while catching none [S] |
| ml.confusion-matrix | Confusion matrix (TP, FP, TN, FN) | B | ml.accuracy | yes | (F) What is a confusion matrix? (F) Define false positive vs false negative. | — | Predictions drop into four cells (TP, FP, TN, FN) as each example is classified [M] |
| ml.precision-recall | Precision and recall | B | ml.confusion-matrix | yes | (F) Precision vs recall? (F) When is recall more important than precision? | — | Same prediction set highlighted two ways: of what we flagged, how many right (precision); of all true ones, how many found (recall) [M] |
| ml.f1-score | F1 score | B | ml.precision-recall | yes | (F) What is F1 and why a harmonic mean? | — | Precision and recall bars with the harmonic mean sagging toward the lower one, vs the arithmetic mean [S] |
| ml.multiclass-metrics | Multi-class metrics: macro, micro, weighted | I | ml.f1-score | yes | (F) Macro vs micro vs weighted averaging? (M) When does it matter? | — | A 3-class confusion matrix; per-class F1 collapses into macro (plain mean), micro (pooled counts) and weighted averages [M] |
| ml.decision-threshold | Decision threshold and the precision-recall tradeoff | B | ml.precision-recall | yes | (F) How does changing the threshold affect precision and recall? | — | A slider moves the cut-off on sorted probabilities; confusion cells, precision and recall update live [M] |
| ml.roc-curve | ROC curve, AUC and the PR curve | I | ml.decision-threshold | yes | (F) What is ROC AUC? (F) What does AUC = 0.5 mean? (M) ROC vs PR curve for imbalanced data? | — | Sweeping the threshold traces points on the ROC curve, area shades in, with a diagonal chance line [M] |
| ml.pr-curve | Precision-recall curve vs ROC | I | ml.roc-curve | yes | (F) ROC vs PR curve for imbalanced data? (M) Why can ROC AUC look good when the model is poor? | — | ROC and PR curves for a 1%-positive dataset side by side: ROC looks great while PR exposes poor precision [M] |
| ml.mse-mae-rmse | MAE, MSE, RMSE | B | ml.loss-function | yes | (F) MAE vs MSE vs RMSE? (F) Which is more sensitive to outliers? | — | Residuals as sticks: absolute length (MAE) vs squared areas (MSE); one outlier balloons the squares [S] |
| ml.r-squared | R-squared | I | ml.mse-mae-rmse | yes | (F) What does R-squared mean? (M) Can R-squared be negative? | — | Data with a mean-only line vs the model line; the shrinking residual area gives the R-squared fraction [S] |
| ml.choosing-a-metric | Choosing a metric from business cost | I | ml.f1-score, ml.mse-mae-rmse | yes | (F) Cancer screening vs spam filter: which metric? (M) Offline metric vs business metric? | — | Two scenarios (cancer screen, spam filter) with cost cards for FP and FN that point the dial to recall or precision [S] |
| ml.ranking-metrics | Ranking metrics: precision@k, MRR, NDCG | A | ml.precision-recall, ml.choosing-a-metric | yes | (M) How do you evaluate a search or recommendation ranking? (S) What does NDCG discount? | — | A ranked result list with relevant hits highlighted; precision@k, MRR and NDCG discounts computed position by position [M] |

### M5 Linear models and gradient descent
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.linear-regression | Linear regression and least squares | B | ml.loss-function, ml.mse-mae-rmse | yes | (F) Explain linear regression. (F) What do the coefficients mean? (F) Why squared error? | — | Dots with a line whose slope and intercept adjust as vertical squared-error squares shrink [M] |
| ml.least-squares | Least squares: fitting by minimizing squared error | B | ml.linear-regression | yes | (F) Why squared error? (F) What is the line of best fit? | — | Residual squares drawn on a candidate line; dragging the line shows the total area bottoming out at the least-squares fit [S] |
| ml.gradient-descent | Gradient descent | B | ml.loss-function, ml.slope-and-derivative | yes | (F) What is gradient descent? (F) Why does it need the gradient? | — | A ball rolls down a loss bowl taking steps proportional to the slope until it settles [M] |
| ml.learning-rate | Learning rate and schedules | B | ml.gradient-descent | yes | (F) What happens if the learning rate is too high or too low? (M) Why decay it over time? | — | Three balls on the same bowl: tiny steps crawl, good steps converge, huge steps bounce out [S] |
| ml.batch-vs-sgd | Batch, stochastic and mini-batch gradient descent | I | ml.gradient-descent | yes | (F) Batch vs SGD vs mini-batch? (M) Effect of a larger batch size? | — | Three paths down a loss surface: smooth batch, jittery SGD, in-between mini-batch, with data batches fed in [M] |
| ml.batch-size-tradeoff | Batch size effects | I | ml.batch-vs-sgd | yes | (F) What happens if you increase the batch size? (M) Why can very large batches generalise worse? | — | Batch size slider: gradient noise, steps per epoch and memory bar all move together [S] |
| ml.local-minima-saddles | Local minima, saddle points and convexity | I | ml.gradient-descent | yes | (F) Does gradient descent always find the best answer? (M) Convex vs non-convex? | — | A bumpy loss landscape with a ball stuck in a small dip vs rolling past a saddle; a convex bowl always finds the bottom [M] |
| ml.linear-regression-assumptions | Linear regression assumptions and multicollinearity | I | ml.linear-regression | yes | (F) What are the assumptions of linear regression? (M) What is multicollinearity? | — | Residual plots that fan out, curve or look random, each tagged with which assumption they break; two correlated features wobble coefficients [M] |
| ml.polynomial-regression | Polynomial features and nonlinearity | I | ml.linear-regression, ml.model-complexity | yes | (F) How can a linear model fit a curve? | — | The same linear model fitted to x, then x and x squared, bending a straight line into a curve [S] |
| ml.logistic-regression | Logistic regression | B | ml.linear-regression, ml.vectors-and-dot-product | yes | (F) Why is it called regression if it classifies? (F) What does the sigmoid do? (M) How do you read a coefficient? | — | A line score squashed through an S-curve into probabilities, with a decision boundary dividing two clouds [M] |
| ml.interpreting-coefficients | Interpreting linear and logistic coefficients | I | ml.logistic-regression | yes | (F) What does a coefficient mean? (M) How do you read an odds ratio? | — | A coefficient bar moves one feature up by one unit and the predicted value or odds change by a visible factor [S] |
| ml.log-loss | Log loss (cross-entropy) | I | ml.logistic-regression, ml.decision-threshold | yes | (F) Why log loss rather than accuracy for training? (M) Why not MSE for logistic regression? | — | A confidence meter: confident-and-right costs near zero, confident-and-wrong shoots up a log curve [S] |
| ml.softmax-regression | Softmax, multi-class outputs and matching loss | I | ml.log-loss | yes | (F) Sigmoid vs softmax? (F) Which output and loss for binary, multi-class and regression? | — | Raw scores bars exponentiate and normalise into probabilities summing to one, next to a binary sigmoid [S] |
| ml.multilabel-classification | Multi-class vs multi-label classification | I | ml.softmax-regression | yes | (F) Multi-class vs multi-label? (F) Which output layer for each? | — | One photo gets several tags; multi-class picks one softmax winner vs multi-label uses independent sigmoids per tag [S] |
| ml.l1-l2-regularization | L1 vs L2 regularization (Ridge, Lasso, Elastic Net) | B | ml.regularization-intuition, ml.linear-regression | yes | (F) Difference between L1 and L2? (F) Lasso vs Ridge? (M) Which gives sparse weights and why? | — | Weight space with a diamond (L1) and circle (L2) constraint touching the loss contours; L1 lands on an axis so a weight becomes zero [M] |
| ml.ridge-lasso-elasticnet | Ridge, Lasso and Elastic Net in practice | I | ml.l1-l2-regularization | yes | (F) Lasso vs Ridge? (M) When would you use Elastic Net? | — | Coefficient paths as the penalty grows: Ridge shrinks smoothly, Lasso drops to zero, Elastic Net blends [M] |

### M6 Trees and ensembles
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.decision-tree | Decision trees (classification and regression) | B | ml.regression-vs-classification | yes | (F) How does a decision tree work? (F) How does a tree predict a number? | — | A sample walks down yes/no questions to a leaf that gives the class or number [M] |
| ml.regression-trees | Regression trees | I | ml.decision-tree | yes | (F) How does a tree predict a number? | — | Data split into regions with a flat average per region, building a step function approximating a curve [S] |
| ml.gini-entropy | Gini impurity and entropy / information gain | I | ml.decision-tree | yes | (F) How does a tree pick a split? (F) Gini vs entropy? | — | Candidate splits compared by impurity bars before and after; the best split is picked [M] |
| ml.tree-overfitting | Tree depth, pruning and overfitting | B | ml.decision-tree, ml.overfitting | yes | (F) Why do trees overfit and how do you control it? | — | A tree grows until each leaf holds one point, then pruning/max-depth collapses it and test error improves [M] |
| ml.ensemble-idea | Why ensembles work (wisdom of crowds) | B | ml.bias-variance | yes | (F) Why does combining models help? | — | Many noisy guessers each point at the truth; their average lands closer than any single one [S] |
| ml.bagging | Bagging, bootstrap sampling and out-of-bag error | B | ml.ensemble-idea | yes | (F) What is bagging? (F) What is bootstrap sampling? (M) What is the OOB score? | — | Bootstrap draws (with replacement) build several datasets; models trained on each vote [M] |
| ml.oob-error | Out-of-bag error | I | ml.bagging | yes | (F) What is the OOB score and why is it free validation? | — | For each tree the rows not drawn are greyed out and used as a free test set, collected into an out-of-bag score [S] |
| ml.random-forest | Random forest | B | ml.bagging, ml.decision-tree | yes | (F) How does a random forest work? (F) How is it different from one tree? | — | Many trees each see random rows and random features, then vote on a new example [M] |
| ml.feature-importance | Feature importance (impurity, permutation) | I | ml.random-forest | yes | (F) How do you find the most important features? (S) Pitfalls of impurity importance? | — | Bars of impurity importance vs shuffling one column and watching the score drop (permutation) [S] |
| ml.boosting | Boosting (sequential weak learners, AdaBoost idea) | B | ml.ensemble-idea | yes | (F) What is boosting? (F) Bagging vs boosting? | — | Each round re-weights the examples the last model missed (bigger dots) and the next learner focuses on them [M] |
| ml.adaboost | AdaBoost | I | ml.boosting | yes | (F) How does AdaBoost reweight samples? (M) What is a decision stump? | — | Misclassified points grow, weak stumps are weighted by accuracy and summed into a strong boundary [M] |
| ml.gradient-boosting | Gradient boosting | I | ml.boosting, ml.gradient-descent | yes | (F) How does gradient boosting work at a high level? (M) What does each new tree fit? | — | A first tree predicts, residual bars appear, the next tree fits those residuals and the prediction improves step by step [M] |
| ml.bagging-vs-boosting | Bagging vs boosting: variance vs bias | I | ml.random-forest, ml.gradient-boosting | yes | (F) Bagging vs boosting; which reduces variance, which bias? | — | Parallel independent trees averaged (variance down) vs a chain of trees fixing errors (bias down), same data [S] |
| ml.xgboost-lightgbm | XGBoost / LightGBM / CatBoost in practice | I | ml.gradient-boosting | yes | (F) Why do boosted trees win on tabular data? (M) Key hyperparameters? | — | A leaf-wise vs level-wise tree growth comparison and a dial panel of key hyperparameters with their effect [S] |

### M7 Other classic models
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.knn | k-nearest neighbours | B | ml.regression-vs-classification | yes | (F) How does kNN work? (F) How do you choose k? | — | A new point with a growing circle capturing k neighbours that vote; changing k flips the boundary [M] |
| ml.distance-metrics | Distance metrics (Euclidean, Manhattan, cosine) | B | ml.knn, ml.vectors-and-dot-product | yes | (F) Euclidean vs cosine distance? | — | Two points with straight-line, city-block path and angle between vectors drawn for each metric [S] |
| ml.bayes-rule | Bayes' rule for ML | B | ml.probability-basics | yes | (F) State Bayes' theorem. (F) Worked example: disease test with a rare disease. | — | A population grid of 1000 people for a rare disease test, counting true and false positives to reach the posterior [M] |
| ml.naive-bayes | Naive Bayes | I | ml.bayes-rule | yes | (F) Why is it called naive? (F) Where is it used? | — | Words in a message multiply per-class likelihoods in a running product that decides spam or not [M] |
| ml.svm-margin | SVM: maximum-margin classifier | I | ml.logistic-regression | yes | (F) What is a support vector? (F) What is the margin? | — | Several separating lines tried; the widest-margin one wins and support vectors light up [M] |
| ml.kernel-trick | Kernel trick and soft margin (C, gamma) | I | ml.svm-margin | yes | (F) Why can an SVM classify data that is not linearly separable? (M) Effect of C and gamma? | — | 1D points not separable on a line lift onto a parabola in 2D where a line separates them; C and gamma sliders reshape the margin [M] |
| ml.parametric-vs-nonparametric | Parametric vs non-parametric models | I | ml.knn, ml.linear-regression | yes | (F) Parametric vs non-parametric models? (M) What happens to each as data grows? | — | A linear model with fixed knobs vs kNN keeping all data as the dataset doubles [S] |
| ml.generative-vs-discriminative | Generative vs discriminative models | I | ml.naive-bayes, ml.logistic-regression | yes | (F) Generative vs discriminative model? Give an example of each. | — | One model draws the boundary between classes; the other models each class cloud and can sample new points [S] |

### M8 Unsupervised learning
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.kmeans | k-means clustering | B | ml.unsupervised-learning, ml.distance-metrics | yes | (F) How does k-means work? (F) k-means vs kNN? | — | Centroids drop, points colour to nearest, centroids move, repeat until stable [M] |
| ml.choosing-k | Choosing k and k-means limits | I | ml.kmeans | yes | (F) What is the elbow method? (M) When does k-means fail? | — | Elbow plot builds as k increases while clusters redraw for each k [S] |
| ml.kmeans-limits | k-means limitations and initialization | I | ml.kmeans | yes | (F) When does k-means fail? (M) Why run it with several random starts? | — | k-means on crescent shapes and unequal-size blobs fails while a different start gives a different answer [S] |
| ml.hierarchical-clustering | Hierarchical clustering | I | ml.kmeans | yes | (F) k-means vs hierarchical clustering? | — | Points merge pair by pair building a dendrogram; cutting at a height gives clusters [M] |
| ml.dbscan | DBSCAN | I | ml.kmeans | yes | (F) What is density-based clustering? (M) DBSCAN vs k-means? | — | A circle around each point counts neighbours, core points chain into dense regions, sparse points become noise [M] |
| ml.pca | PCA and explained variance | I | ml.curse-of-dimensionality, ml.mean-variance-normal | yes | (F) What is PCA and why use it? (F) How do you choose the number of components? | — | A tilted cloud of points gets a new axis along its widest spread and points project onto it [M] |
| ml.pca-variance | Explained variance and choosing components | I | ml.pca | yes | (F) How do you choose the number of components? (M) PCA vs feature selection? | — | Scree bars of explained variance with a cumulative line crossing 95% to choose components [S] |
| ml.anomaly-detection | Anomaly detection (z-score, isolation forest) | I | ml.unsupervised-learning, ml.mean-variance-normal | yes | (F) What is an anomaly? (M) How would you detect fraud with few labels? | — | A bell curve with z-score thresholds flags far points; isolation forest isolates an outlier in few random cuts [S] |
| ml.semi-supervised-self-supervised | Semi-supervised and self-supervised learning | A | ml.supervised-learning, ml.unsupervised-learning | yes | (M) How do you learn with few labels? (S) What is self-supervised learning and why does it scale? | — | A few labelled dots spread labels to neighbours (semi); then a masked-word task makes labels from raw data itself [M] |

### M9 Feature engineering and data preparation
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.missing-values | Handling missing values | B | ml.outliers-and-noise | yes | (F) How do you handle missing data? | — | A table with blank cells filled by mean, median, a "missing" flag, or rows dropped, each shown side by side [S] |
| ml.categorical-encoding | One-hot, label and ordinal encoding | B | ml.features-and-labels | yes | (F) One-hot vs label encoding? (F) What if a category has many values? | — | The column "colour" turns into one-hot columns vs integer codes that falsely imply order [S] |
| ml.feature-scaling | Scaling: standardization, min-max and log transforms | B | ml.mean-variance-normal | yes | (F) Normalization vs standardization? (F) Which models need scaling? (M) Why log-transform a feature? | — | Two features with different ranges on axes; scaling reshapes elongated contours into round ones so descent runs straight [M] |
| ml.skew-transforms | Skewed data and log transforms | I | ml.feature-scaling | yes | (F) Why log-transform a skewed feature? | — | A right-skewed histogram gets a log transform and becomes bell-shaped [S] |
| ml.feature-creation | Feature engineering: interactions, aggregates, dates | I | ml.features-and-labels | yes | (F) What is feature engineering? Give examples. | — | Raw timestamp and price columns spawn new columns (hour, weekday, ratio, rolling mean) that sharpen a pattern [S] |
| ml.text-features-basics | Text to numbers: bag of words and TF-IDF | I | ml.features-and-labels | yes | (F) What is TF-IDF? (F) Bag of words limitations? | — | Sentences become word-count rows (bag of words), then common words shrink in TF-IDF weight [M] |
| ml.feature-selection | Feature selection: filter, wrapper, embedded | I | ml.l1-l2-regularization | yes | (F) Feature selection vs dimensionality reduction? | — | A feature grid scored by filter, wrapper and embedded methods, dropping weak columns [S] |
| ml.data-leakage | Data leakage | B | ml.train-test-split | yes | (F) What is data leakage? (F) Why is scaling before the split leakage? | — | A test-set fact secretly flows backward into the training pipeline, inflating the score; sealing the pipe drops it to honest [M] |
| ml.target-encoding | Target encoding and its leakage risk | A | ml.categorical-encoding, ml.data-leakage | yes | (M) How do you encode a category with thousands of values? (S) How can target encoding leak the label? | — | Category replaced by its target mean; computed on all rows it leaks the label, computed out-of-fold it does not [M] |
| ml.pipelines | Preprocessing pipelines (fit on train only) | I | ml.data-leakage, ml.feature-scaling | yes | (F) Why use a pipeline? (M) fit vs transform? | — | A pipeline box: fit scalers on train rows only, then transform test rows with the stored values [S] |

### M10 Model selection and practical pitfalls
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.cross-validation | k-fold cross-validation | B | ml.validation-set | yes | (F) What is k-fold cross-validation and why use it? | — | Data cut into k folds; each fold takes a turn as validation and the scores average [M] |
| ml.cv-variants | Stratified, group and time-series CV | I | ml.cross-validation, ml.iid-assumption | yes | (F) Why stratify a split? (M) Which CV for time series? (M) Why group k-fold? | — | Three splitters side by side: stratified folds keep ratios, group folds keep users together, time folds only look backward [M] |
| ml.stacking | Stacking and blending | A | ml.gradient-boosting, ml.cross-validation | yes | (M) What is stacking? (S) Why use out-of-fold predictions for the meta-model? | — | Several base models output predictions that feed a meta-model; out-of-fold predictions shown to avoid leakage [M] |
| ml.grid-random-search | Grid vs random search and tuning | I | ml.model-parameters, ml.cross-validation | yes | (F) What is a hyperparameter and how do you tune it? (F) Grid vs random search? | — | A 2D hyperparameter grid vs random points; random covers the important axis more diversely [M] |
| ml.bayesian-optimization | Bayesian optimization for tuning | A | ml.grid-random-search | yes | (M) Why can Bayesian optimization beat random search? (S) What is the surrogate model? | — | A surrogate curve with uncertainty band guides the next hyperparameter to try, homing in on the optimum [M] |
| ml.imbalanced-data | Imbalanced classes: weights, resampling, SMOTE | B | ml.precision-recall | yes | (F) How do you handle imbalanced data? (F) What is SMOTE? | — | A 1%-positive dataset where the model ignores positives; class weights tilt the loss until positives get found [M] |
| ml.resampling-smote | Over/under-sampling, SMOTE and class weights | I | ml.imbalanced-data | yes | (F) What is SMOTE? (M) Class weights vs resampling? | — | Minority points get duplicated, majority points dropped, and SMOTE places new points along lines between minority neighbours [M] |
| ml.cost-sensitive-learning | Cost-sensitive learning and focal loss | A | ml.imbalanced-data, ml.choosing-a-metric | yes | (M) How do you build unequal error costs into training? (S) What is focal loss? | — | A cost matrix of FN versus FP dollars shifts the decision threshold to minimise total cost [M] |
| ml.error-analysis | Error analysis: what to try when a model underperforms | I | ml.confusion-matrix, ml.learning-curves | yes | (F) Model is poor; what do you try first? (M) Good offline but bad in production; why? | — | A pile of misclassified examples sorted into buckets by cause, the biggest bucket guiding the next fix [S] |
| ml.more-data-vs-better-model | More data vs better model vs better features | I | ml.learning-curves, ml.error-analysis | yes | (F) Model underperforms; what do you try first? (M) How do learning curves decide? | — | Learning-curve gap decides a three-way fork: more data, better features or a bigger model [S] |
| ml.calibration | Probability calibration | A | ml.log-loss, ml.roc-curve | yes | (M) What does a predicted probability of 0.8 mean? (S) How do you calibrate a model (Platt, isotonic)? | — | A reliability diagram: predicted 0.8 bins vs actual rate, the curve bows from the diagonal and a calibration step straightens it [M] |
| ml.shap-values | SHAP values and per-prediction explanations | A | ml.feature-importance | yes | (M) How do you explain one prediction? (S) What is a Shapley value? | — | A prediction starts at the average and each feature adds or subtracts a bar to reach the final output (waterfall) [M] |
| ml.lime-pdp | LIME and partial dependence | A | ml.feature-importance | yes | (M) LIME vs SHAP? (S) What does a partial dependence plot show and where does it mislead? | — | A local linear model fitted around one point explains it (LIME); a partial-dependence curve sweeps one feature across the model [M] |
| ml.fairness-metrics | Fairness metrics: parity and equalized odds | A | ml.fairness-basics, ml.confusion-matrix | yes | (M) How do you measure fairness? (S) Why can you not satisfy every fairness metric at once? | — | Two groups with confusion matrices; demographic parity, equal opportunity and equalised odds computed from them [M] |

### M11 Neural networks
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.neuron | The artificial neuron (weighted sum + activation) | B | ml.logistic-regression | yes | (F) What is an artificial neuron? | — | Inputs times weights sum in a circle, plus bias, through an activation to one output [S] |
| ml.perceptron-xor | Perceptron and why one neuron is not enough (XOR) | B | ml.neuron | yes | (F) What is a perceptron? (M) Why can't a single perceptron learn XOR? | — | A line separates AND but no single line separates XOR points; adding a second neuron bends the boundary [M] |
| ml.layers-mlp | Layers, hidden units, the MLP and the forward pass | B | ml.neuron | yes | (F) What is a multilayer perceptron? (F) What do hidden layers do? (F) What is the forward pass? | — | Columns of neurons with a signal lighting up layer by layer from input to output [M] |
| ml.forward-pass | Forward pass and matrix shapes | B | ml.layers-mlp, ml.matrices-and-matmul | yes | (F) What is the forward pass? (F) What shape is the weight matrix? | — | A tiny input vector multiplies a weight matrix, adds bias, applies activation, with matrix shapes labelled each step [M] |
| ml.activation-functions | Activation functions (sigmoid, tanh, ReLU) | B | ml.layers-mlp | yes | (F) Why do we need activation functions? (F) Why ReLU over sigmoid? | — | Sigmoid, tanh and ReLU curves with a signal passing through; stacking without them collapses to a line [M] |
| ml.universal-approximation | Why depth and nonlinearity help | I | ml.activation-functions | yes | (F) Why does a deep network without activations collapse to a linear one? | — | Adding ReLU units one at a time lets a piecewise-linear curve hug a target curve closer [M] |
| ml.nn-loss-output | Output layers and losses | I | ml.softmax-regression, ml.layers-mlp | yes | (F) Which output activation and loss for binary, multi-class and regression? | — | A table-like panel: regression, binary and multi-class heads each swap output layer and loss as a toggle is flipped [S] |
| ml.chain-rule | Chain rule and computation graphs | B | ml.gradient-descent | yes | (F) What role does the chain rule play in neural networks? | — | A computation graph where small changes multiply along the path from weight to loss [M] |
| ml.backpropagation | Backpropagation | B | ml.layers-mlp, ml.chain-rule | yes | (F) Explain backpropagation. (F) Forward vs backward pass? | — | A forward pass computes the loss, then error flows backward node by node producing gradients for each weight [L] |
| ml.training-loop | The training loop: epoch, batch, iteration | B | ml.backpropagation, ml.batch-vs-sgd | yes | (F) Epoch vs batch vs iteration? | — | Data batches stream through forward, loss, backward, update inside an epoch counter loop [M] |
| ml.vanishing-exploding-gradients | Vanishing and exploding gradients | I | ml.backpropagation, ml.activation-functions | yes | (F) What is the vanishing gradient problem? (M) How do you fix it? | — | Gradient arrows through many layers shrink toward zero (sigmoid) or blow up, with colour intensity per layer [M] |
| ml.weight-initialization | Weight initialization (Xavier / He) | I | ml.vanishing-exploding-gradients | yes | (F) Why not initialize all weights to zero? | — | Activation histograms per layer: zero init stays identical, bad scale vanishes, Xavier/He keeps spread steady [S] |

### M12 Training deep networks
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.adaptive-optimizers | Optimizers: momentum, RMSProp and Adam | I | ml.batch-vs-sgd | yes | (F) What is an optimizer? (F) SGD vs Adam? (M) What does momentum do? | — | Balls with SGD, momentum and Adam on the same ravine: SGD zigzags, momentum smooths, Adam adapts per-axis [M] |
| ml.lr-schedules | Learning-rate schedules and warmup | I | ml.learning-rate, ml.adaptive-optimizers | yes | (F) Why change the learning rate during training? | — | A loss curve with the learning-rate line beneath: warmup ramp then decay (step, cosine) [S] |
| ml.dropout | Dropout | B | ml.overfitting, ml.layers-mlp | yes | (F) What is dropout? (F) Is dropout used at inference? | — | Neurons randomly greyed out each training step; at test time all turn on with scaled outputs [S] |
| ml.batch-norm | Batch normalization | I | ml.feature-scaling, ml.layers-mlp | yes | (F) What is batch norm and why does it help? (M) Batch norm train vs eval? | — | Activations in a mini-batch re-centred to mean zero, scaled to unit spread, then given learned scale and shift [M] |
| ml.layer-norm | Layer normalization vs batch norm | I | ml.batch-norm | yes | (F) Batch norm vs layer norm? | — | The same activation grid normalised down columns (batch norm) vs across each row (layer norm) [S] |
| ml.weight-decay-dl | Weight decay and data augmentation for deep nets | I | ml.l1-l2-regularization, ml.dropout | yes | (F) How do you reduce overfitting in a neural net? (F) What is data augmentation? | — | Weights shrink slightly every update; an image flips and crops to make augmented copies [S] |
| ml.data-augmentation | Data augmentation | I | ml.overfitting | yes | (F) What is data augmentation? (M) Which augmentations are unsafe for text or digits? | — | One cat photo flipped, cropped, rotated and colour-shifted into many training examples [S] |
| ml.debugging-training | Debugging a network that won't train | I | ml.training-loop, ml.learning-rate | yes | (F) Loss is not decreasing; what do you check? (M) Loss is NaN? | — | A checklist flow with loss curves for each failure (flat, NaN, oscillating) pointing to the likely fix, starting with overfit one batch [M] |
| ml.gradient-clipping | Gradient clipping | I | ml.vanishing-exploding-gradients, ml.training-loop | yes | (F) What is gradient clipping and when do you need it? | — | An exploding gradient arrow cut back to a maximum length before the update [S] |
| ml.gpu-and-frameworks | Why GPUs, tensors and autograd frameworks | B | ml.layers-mlp | yes | (F) Why are GPUs used for deep learning? (F) What is a tensor? | — | A CPU working a few tasks one by one vs a GPU grid doing thousands in parallel on a tensor [S] |
| ml.dl-vs-classic | Choosing a model: classic ML vs deep learning | I | ml.random-forest, ml.logistic-regression, ml.knn, ml.layers-mlp | yes | (F) Deep learning vs traditional ML? (F) How do you choose a model for tabular data? (M) Why do GBDTs often beat NNs on tables? | — | Tabular rows vs images: performance bars for gradient boosting and deep nets flip depending on data type and size [S] |
| ml.autoencoders | Autoencoders | A | ml.pca, ml.layers-mlp, ml.backpropagation | yes | (M) What is an autoencoder used for? (S) Autoencoder vs PCA? | — | Input squeezed through a narrow bottleneck then rebuilt; the reconstruction error and compressed code shown [M] |
| ml.gans-intro | Generative adversarial networks | A | ml.backpropagation | yes | (M) How does a GAN train? (S) Why is GAN training unstable? | — | A forger and a detective network alternate: fakes improve as the detective catches them [M] |
| ml.model-compression | Model compression: pruning, quantization, distillation | A | ml.layers-mlp | yes | (M) How do you shrink a model for a phone? (S) Quantization vs distillation? | — | A big model shrinks three ways: pruned weights, lower-bit numbers (quantization) and a student copying a teacher [M] |
| ml.distributed-training | Distributed training: data parallelism and mixed precision | A | ml.training-loop, ml.gpu-and-frameworks | yes | (M) How do you train on many GPUs? (S) Data vs model parallelism; what is mixed precision? | — | Data split across GPUs, each computing gradients that are averaged (all-reduce) before a shared update [M] |

### M13 Convolutional networks
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.images-as-tensors | Images as numbers; why MLPs struggle on images | B | ml.layers-mlp | yes | (F) Why not feed an image into a plain MLP? (F) How is an image stored as numbers? | — | A photo zooms into a pixel grid of numbers across RGB channels; flattening to an MLP breaks neighbourhoods [S] |
| ml.convolution | Convolution and filters | B | ml.images-as-tensors | yes | (F) What does a convolution layer do? (F) What is a filter/kernel? | — | A small filter slides over an image grid producing a feature map cell by cell [M] |
| ml.stride-padding | Stride, padding and output size | B | ml.convolution | yes | (F) How do you compute the output size of a conv layer? | — | The same filter with stride 1 vs 2 and with/without padding, output size formula filling in [S] |
| ml.pooling | Pooling | B | ml.convolution | yes | (F) What does max pooling do? | — | A 2x2 window takes the max of each patch shrinking the feature map [S] |
| ml.cnn-architecture | CNN architecture: conv-pool-dense, feature hierarchies | B | ml.pooling | yes | (F) Walk through a CNN. (M) Why do CNNs have fewer parameters than MLPs? | — | An image passes conv, pool, conv, pool, dense with feature maps showing edges, then shapes, then objects [M] |
| ml.resnet-skip | Skip connections and ResNet | I | ml.cnn-architecture, ml.vanishing-exploding-gradients | yes | (F) What is a residual connection? (M) Why do residual connections help? | — | A block where the input bypasses two layers and adds to the output, with gradients flowing along the shortcut [M] |
| ml.transfer-learning | Transfer learning and fine-tuning a pretrained CNN | I | ml.cnn-architecture | yes | (F) What is transfer learning and when would you use it? | — | A pretrained network with frozen early layers, a new head trained on a small dataset [S] |
| ml.iou-nms | Object detection basics: IoU and NMS | A | ml.cnn-architecture | yes | (M) What is IoU? (S) What does non-max suppression do? | — | Two boxes overlap with IoU computed as overlap over union; overlapping detections pruned by non-max suppression [M] |

### M14 Sequences (boundary with genai)
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.sequence-data | Sequence data and why order matters | B | ml.layers-mlp | yes | (F) Why can't a plain MLP handle sequences well? | — | The sentence "dog bites man" vs "man bites dog" as an unordered bag vs an ordered sequence [S] |
| ml.rnn | Recurrent neural networks | I | ml.layers-mlp, ml.backpropagation | yes | (F) Why can't an MLP handle sequences well? (F) How does an RNN work? (F) What is the hidden state? | — | A cell unrolled over time steps passing its hidden state forward word by word [M] |
| ml.bptt-vanishing | Backprop through time and long-range forgetting | I | ml.rnn, ml.vanishing-exploding-gradients | yes | (F) Why do RNNs struggle with long sequences? | — | Gradient arrow travelling back through many time steps fading to nothing, so early words are forgotten [M] |
| ml.lstm-gru | LSTM and GRU | I | ml.bptt-vanishing | yes | (F) How does LSTM solve the vanishing gradient problem? (M) LSTM vs GRU? | — | An LSTM cell with forget, input and output gates opening and closing around a cell-state conveyor [L] |
| ml.word-embeddings | Embeddings: words (and items) as vectors | I | ml.layers-mlp, ml.distance-metrics | yes | (F) What is an embedding? (F) Embeddings vs one-hot? | — | Words as points in a 2D map where king minus man plus woman lands near queen [M] |
| ml.seq2seq-attention-intro | Seq2seq and the limits of RNNs (hand-off to attention) | A | ml.lstm-gru, ml.word-embeddings | yes | (M) Why was attention introduced? | — | An encoder squeezes a long sentence into one vector (bottleneck), then the decoder peeks back at every word with a highlight [M] |

### M15 Experimentation
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.hypothesis-testing | Hypothesis tests, p-values and power | I | ml.mean-variance-normal, ml.probability-basics | yes | (F) What does a p-value mean? (F) Null vs alternative hypothesis? (F) Type I vs type II error? (M) What is statistical power? | — | Null-hypothesis bell curve with an observed result and shaded tail giving the p-value; alpha, power and error types in a 2x2 [L] |
| ml.confidence-intervals | Confidence intervals and the bootstrap | I | ml.bagging, ml.mean-variance-normal | yes | (F) What does a 95% confidence interval mean? (M) How do you get one for any metric with bootstrap? | — | Repeated bootstrap resamples build a histogram of the statistic with the middle 95% marked [M] |
| ml.ab-test-basics | A/B testing basics: control, treatment, randomization | I | ml.hypothesis-testing | yes | (F) What is an A/B test? (F) Why randomize? | — | Users randomly split into control and treatment, conversion bars compared with a noise band [M] |
| ml.ab-sample-size | Sample size, power and effect size in A/B tests | I | ml.ab-test-basics | yes | (F) How many users does an A/B test need? (M) What is the minimum detectable effect? | — | Effect size and variance sliders change the number of users needed as the two distributions separate [M] |
| ml.ab-peeking | Peeking and early stopping in experiments | A | ml.ab-sample-size | yes | (M) Why is checking the p-value every day a problem? (S) Sequential testing? | — | A p-value trace over time dipping below 0.05 by chance when checked daily, vs a pre-planned stopping point [M] |
| ml.multiple-comparisons | Multiple comparisons | A | ml.ab-sample-size | yes | (M) You tested 20 metrics and one is significant; is it real? (S) Bonferroni vs false discovery rate? | — | Twenty metrics tested at 5%: one lights up by luck; a Bonferroni-corrected threshold removes it [S] |
| ml.sample-ratio-mismatch | Sample ratio mismatch and guardrail metrics | A | ml.ab-sample-size | yes | (M) Your 50/50 split came out 53/47; what now? (S) What are guardrail metrics? | — | A planned 50/50 split arrives as 53/47, flagged by a chi-square check, invalidating the result [S] |
| ml.cuped | Variance reduction (CUPED) | A | ml.ab-sample-size | yes | (S) How can you detect the same effect with fewer users? | — | Pre-experiment covariate subtracts predictable variance, narrowing the confidence band [M] |
| ml.ab-interference | Interference and network effects in experiments | A | ml.ab-test-basics | yes | (M) When does user-level randomisation break? (S) Cluster or switchback tests? | — | A social graph where treated users influence control friends, contaminating the comparison; cluster randomisation fixes it [M] |
| ml.bandits | Multi-armed bandits | A | ml.ab-test-basics | yes | (M) Bandit vs A/B test? (S) Explore vs exploit, epsilon-greedy vs Thompson sampling? | — | Three slot machines with estimated payouts; explore vs exploit shifts pulls toward the best arm over time [M] |
| ml.offline-vs-online-eval | Offline metrics vs online experiments | I | ml.ab-test-basics, ml.choosing-a-metric | yes | (F) Why can a better offline metric still fail online? (M) Model AUC improved; how do you decide to ship? | — | A model with better offline AUC loses in live traffic; a gap between offline and online metric panels [S] |

### M16 ML in practice
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.model-serving-basics | Training vs inference; batch vs real-time serving | I | ml.ml-workflow | yes | (F) Training vs inference? (M) Batch vs online prediction? | — | Training happens once on a big data pile, then single requests flow through a deployed model (batch job vs real-time endpoint) [S] |
| ml.data-drift | Data drift and concept drift | I | ml.model-serving-basics | yes | (F) What is model drift? (M) How do you monitor it? | — | The input distribution curve slides away from the training one over time while accuracy decays [M] |
| ml.training-serving-skew | Training-serving skew | A | ml.model-serving-basics, ml.pipelines | yes | (M) Why does a model score well offline and fail live? (S) How do feature stores help? | — | Training pipeline and serving pipeline compute "age" differently so one feature column disagrees between them [M] |
| ml.drift-detection | Detecting drift: PSI and statistical tests | A | ml.data-drift, ml.hypothesis-testing | yes | (M) How would you monitor for drift? (S) PSI vs KS test? | — | Two histograms compared with PSI/KS statistic bars triggering an alert when a threshold is crossed [M] |
| ml.online-learning | Online learning and retraining strategies | A | ml.data-drift, ml.batch-vs-sgd | yes | (M) How often should you retrain? (S) Online learning vs periodic retraining? | — | A model updated one example at a time as a stream flows in vs periodic full retraining [S] |

### M17 Reinforcement learning basics (hand-off to genai RLHF)
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| ml.rl-basics | Reinforcement learning: agent, environment, reward | I | ml.what-is-ml, ml.probability-basics | yes | (F) What is reinforcement learning? (F) How does it differ from supervised learning? | — | An agent in a grid maze takes actions, receives rewards and state updates in a loop [M] |
| ml.q-learning | Q-learning and value functions | A | ml.rl-basics | yes | (M) What does the Q-table store? (S) Exploration vs exploitation? | — | A table of state-action values updating after each step as the agent learns the best path [M] |
| ml.policy-gradient | Policy gradients | A | ml.rl-basics, ml.backpropagation | yes | (M) Value-based vs policy-based RL? (S) Why use a baseline to reduce variance? | — | Action probabilities nudged up when an episode reward is high and down when low [M] |

## Questions-only items
IDs are `ml.q.<slug>`. These carry fresher questions with no concept of their own (explanations live in the concepts named).
- ml.q.random-forest-vs-tree — Why is a random forest better than one decision tree?
- ml.q.type1-vs-type2 — Type I vs type II error and false positives/negatives.
- ml.q.bootstrap-vs-cv — Bootstrap vs cross-validation?
- ml.q.generalization-gap — What is the generalization gap and how do you shrink it?
- ml.q.when-not-to-use-ml — When should you not use machine learning?
- ml.q.gini-vs-entropy — Gini vs entropy for splitting?
- ml.q.normalization-vs-standardization — Normalization vs standardization?
- ml.q.sigmoid-vs-softmax — Sigmoid vs softmax: when each?
- ml.q.relu-vs-sigmoid — Why ReLU in hidden layers?
- ml.q.epoch-batch-iteration — Epoch vs batch vs iteration?
- ml.q.cnn-vs-mlp — Why a CNN instead of an MLP for images?
- ml.q.rnn-vs-lstm — What problem does LSTM solve over an RNN?
- ml.q.dropout-train-vs-test — Dropout at training vs inference?
- ml.q.batchnorm-train-vs-eval — Batch norm in training vs evaluation?
- ml.q.pca-vs-feature-selection — PCA vs feature selection?
- ml.q.leakage-example — Give an example of data leakage and its fix.
- ml.q.handle-missing — Ways to handle missing values?
- ml.q.handle-imbalance — Three ways to handle imbalanced data?
- ml.q.precision-vs-recall-example — Example where precision matters more; example where recall matters more.
- ml.q.roc-vs-pr — ROC AUC vs PR AUC for imbalanced data?
- ml.q.bias-variance-symptoms — Tell high bias from high variance using train/validation error.

## Review notes
Cuts, merges and additions relative to `ml.draft.md` (140 concepts) -> 113 concepts (B 60, I 52, A 1; anim yes 66 = 58%, anim no 47).

Additions (5, replacing `stats.*` placeholders; all B except one I): `ml.vectors-and-dot-product` (genai `ml.vectors`), `ml.slope-and-derivative` (gradient descent prerequisite; fresher "what is a derivative"), `ml.probability-basics` (genai `ml.probability-basics`, Bayes), `ml.mean-variance-normal` (outliers, scaling, PCA, tests), `ml.hypothesis-testing` (replaces `stats.hypothesis-testing` and the draft's `ml.hypothesis-pvalue-ml`, which was merged into it).

Merges (id kept = first): `ml.baseline-model` -> `ml.ml-workflow`; `ml.data-quality` + `ml.outlier-handling` -> `ml.outliers-and-noise`; `ml.fairness-basics` -> `ml.sampling-and-bias`; `ml.model-complexity` -> `ml.bias-variance`; `ml.more-data-vs-better-model` -> `ml.error-analysis`; `ml.pr-curve` -> `ml.roc-curve`; `ml.logistic-loss` -> `ml.log-loss`; `ml.nn-loss-output` -> `ml.softmax-regression`; `ml.least-squares` -> `ml.linear-regression`; `ml.ridge-lasso-elasticnet` -> `ml.l1-l2-regularization`; `ml.interpreting-coefficients` -> `ml.logistic-regression`; `ml.regression-trees` -> `ml.decision-tree`; `ml.oob-error` -> `ml.bagging`; `ml.adaboost` -> `ml.boosting`; `ml.model-choice` -> `ml.dl-vs-classic`; `ml.pca-variance` -> `ml.pca`; `ml.choosing-k` + `ml.kmeans-limits` -> `ml.choosing-k`; `ml.skew-transforms` -> `ml.feature-scaling`; `ml.resampling-smote` -> `ml.imbalanced-data`; `ml.momentum` -> `ml.adaptive-optimizers`; `ml.batch-size-tradeoff` -> `ml.batch-vs-sgd`; `ml.forward-pass` -> `ml.layers-mlp`; `ml.universal-approximation` -> dropped into `ml.activation-functions` explanation; `ml.sequence-data` -> `ml.rnn`; `ml.data-augmentation` -> `ml.weight-decay-dl`; `ml.polynomial-regression` -> folded into the `ml.overfitting` animation (curve fit demo).

Demoted to question-only (definition/comparison, no moving parts): `ml.hyperparameters`, `ml.stratified-split`, `ml.multiclass-metrics`, `ml.correlation-vs-causation`, `ml.bagging-vs-boosting`.

Fresher-fit edits: every B/I row now has an (F) seed (previous (M)-only rows such as iid-assumption, curse-of-dimensionality, learning-curves, local-minima, log-loss, feature-importance, gradient-boosting, kernel-trick, perceptron-xor, anomaly-detection, cv-variants, error-analysis, offline-vs-online-eval, data-drift were rewritten with a fresher entry question). Verified the 30 most common fresher ML questions are covered: supervised/unsupervised, overfitting, bias-variance, regularization L1/L2, precision/recall/F1/ROC, confusion matrix, cross-validation, imbalance, missing values, scaling, encoding, leakage, gradient descent, learning rate, activation functions, backprop, dropout, batch norm, CNN, RNN/LSTM, PCA, k-means, kNN, SVM, naive Bayes, RF, bagging vs boosting, hyperparameters, p-value, A/B test.

Boundary ids genai may rely on (all exist in this list): ml.vectors-and-dot-product, ml.probability-basics, ml.supervised-learning, ml.regression-vs-classification (replaces `ml.classification`), ml.layers-mlp (replaces `ml.neural-network`), ml.loss-function, ml.gradient-descent, ml.backpropagation, ml.overfitting, ml.train-test-split, ml.precision-recall, ml.training-loop, ml.adaptive-optimizers, ml.lr-schedules, ml.layer-norm, ml.dropout, ml.weight-decay-dl, ml.word-embeddings, ml.rnn, ml.lstm-gru, ml.bptt-vanishing, ml.resnet-skip, ml.transfer-learning, ml.log-loss (replaces `ml.nn-loss-output`), ml.seq2seq-attention-intro, ml.gpu-and-frameworks.

Counts (script-verified): 113 concepts; B 60 / I 52 / A 1; anim yes 66 (58%). Prerequisites verified acyclic and in learning order. `domain.json` softTarget should drop from 500 to about 115 concepts. Items flipped to anim no on review: iid-assumption, early-stopping, anomaly-detection (state change is small; a diagram in the explanation is enough).

## Override revision
Overrides applied: no cap, anim yes for every row, A tier rebuilt, size tags added.

Restored as concepts (merged or demoted in review only to meet the cap or the 60% animation target): ml.hyperparameters, ml.baseline-model, ml.correlation-vs-causation, ml.stratified-split, ml.outlier-handling, ml.fairness-basics, ml.model-complexity, ml.multiclass-metrics, ml.pr-curve, ml.least-squares, ml.polynomial-regression, ml.batch-size-tradeoff, ml.interpreting-coefficients, ml.ridge-lasso-elasticnet, ml.regression-trees, ml.oob-error, ml.adaboost, ml.bagging-vs-boosting, ml.kmeans-limits, ml.pca-variance, ml.skew-transforms, ml.resampling-smote, ml.more-data-vs-better-model, ml.forward-pass, ml.universal-approximation, ml.nn-loss-output, ml.data-augmentation, ml.sequence-data. Also promoted from question-only to concepts because they have a visual mechanism: ml.parametric-vs-nonparametric, ml.generative-vs-discriminative. Their standalone `ml.q.*` entries were removed from the questions list (the questions now live in the concept seeds). Not restored because they are true duplicates of an existing concept: draft ml.logistic-loss (= ml.log-loss), ml.model-choice (= ml.dl-vs-classic), ml.hypothesis-pvalue-ml (= ml.hypothesis-testing).

Added (not in the final or draft): ml.matrices-and-matmul (beginner prerequisite for the forward pass), ml.multilabel-classification, ml.gradient-clipping, ml.confidence-intervals, ml.ab-sample-size, ml.rl-basics (I; hand-off for genai RLHF and PPO).

Advanced tier (A) added: ml.ranking-metrics, ml.semi-supervised-self-supervised, ml.target-encoding, ml.cost-sensitive-learning (focal loss), ml.bayesian-optimization, ml.stacking, ml.calibration, ml.shap-values, ml.lime-pdp, ml.fairness-metrics, ml.autoencoders, ml.gans-intro, ml.model-compression, ml.distributed-training, ml.iou-nms, A/B pitfalls (ml.ab-peeking, ml.multiple-comparisons, ml.sample-ratio-mismatch, ml.cuped, ml.ab-interference, ml.bandits), MLOps (ml.training-serving-skew, ml.drift-detection, ml.online-learning), and a new module M17 Reinforcement learning basics (ml.rl-basics, ml.q-learning, ml.policy-gradient). The existing A item ml.seq2seq-attention-intro is kept.

Placement: new rows sit inside their natural module (for example the A/B pitfalls under M15, calibration, SHAP and fairness metrics at the end of M10, model compression and distributed training at the end of M12). Prerequisites remain a DAG and every new id appears after its prerequisites. Boundary ids genai relies on are unchanged; new offers for genai: ml.rl-basics, ml.policy-gradient, ml.model-compression, ml.distributed-training, ml.calibration.

Final counts (script-verified): 175 concepts; B 67 / I 81 / A 27; anim yes 175 = total (True). Every row now has an `animation idea` ending in a size tag [S]/[M]/[L]. The counts in `## Review notes` above are superseded by this section.
