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
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.vectors-and-dot-product | Vectors and the dot product | B | — | yes | (F) What is a vector and what does a dot product measure? (F) Why do ML models treat data as vectors? | — |
| ml.slope-and-derivative | Slope, derivative and gradient | B | — | yes | (F) What is a derivative in plain words? (F) What is a gradient? | — |
| ml.probability-basics | Probability basics | B | — | no | (F) What is probability? (F) Independent vs mutually exclusive events? (F) What is conditional probability? | — |
| ml.mean-variance-normal | Mean, variance and the normal distribution | B | — | yes | (F) Mean vs median: which is robust to outliers? (F) What are variance and standard deviation? (F) What is a normal distribution? | — |

### M1 What is ML
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.what-is-ml | What is machine learning | B | — | yes | (F) What is ML and how does it differ from traditional programming? | — |
| ml.model-parameters | A model, its parameters and "learning" | B | ml.what-is-ml | no | (F) What does it mean for a model to "learn"? (F) Parameter vs hyperparameter? | — |
| ml.supervised-learning | Supervised learning | B | ml.what-is-ml | yes | (F) Supervised vs unsupervised learning? (F) Give an example of each. | — |
| ml.unsupervised-learning | Unsupervised learning | B | ml.what-is-ml | no | (F) What is unsupervised learning and where is it used? | — |
| ml.regression-vs-classification | Regression vs classification | B | ml.supervised-learning | no | (F) Difference between regression and classification? (F) Is predicting house price classification? | — |
| ml.features-and-labels | Features, labels and examples | B | ml.supervised-learning | yes | (F) What are features and labels? (F) What is one row of a dataset? | — |
| ml.ml-workflow | The ML project workflow, with a baseline first | B | ml.features-and-labels | no | (F) Walk me through the steps of an ML project. (F) Why start with a simple baseline? | — |

### M2 Data and the evaluation setup
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.train-test-split | Train/test split | B | ml.features-and-labels | yes | (F) Why do we split data into train and test? (F) What is a test set for? | — |
| ml.validation-set | Training, validation and test sets | B | ml.train-test-split | no | (F) Difference between validation and test set? | — |
| ml.loss-function | Loss function | B | ml.model-parameters | yes | (F) What is a loss function? (F) Loss function vs metric? | — |
| ml.outliers-and-noise | Data quality: noise, outliers, bad labels | B | ml.features-and-labels, ml.mean-variance-normal | no | (F) What is an outlier and how do you handle it? (F) What if some labels are wrong? | — |
| ml.sampling-and-bias | Sampling, selection bias and fairness | I | ml.train-test-split | no | (F) What is sampling bias? (M) Training data is not representative of production; what happens? (M) How can a model be unfair? | — |
| ml.iid-assumption | The i.i.d. assumption and time-aware splits | I | ml.train-test-split | no | (F) Why not shuffle time-series data before splitting? (M) How would you split time-series data? | — |
| ml.curse-of-dimensionality | Curse of dimensionality | I | ml.features-and-labels | no | (F) What is the curse of dimensionality? (M) Why does adding features hurt with little data? | — |

### M3 Generalization
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.overfitting | Overfitting | B | ml.train-test-split, ml.loss-function | yes | (F) What is overfitting and how do you detect it? (F) How do you prevent it? | — |
| ml.underfitting | Underfitting | B | ml.overfitting | yes | (F) Overfitting vs underfitting? | — |
| ml.bias-variance | Bias, variance and model complexity | B | ml.underfitting, ml.overfitting | yes | (F) Explain the bias-variance tradeoff. (F) High bias vs high variance symptoms? (F) How does model complexity affect error? | — |
| ml.learning-curves | Reading learning curves | I | ml.bias-variance | yes | (F) What does a gap between train and validation error mean? (M) Would more data help here? | — |
| ml.regularization-intuition | Regularization: why penalize complexity | B | ml.overfitting | yes | (F) What is regularization and why is it used? | — |
| ml.early-stopping | Early stopping | I | ml.overfitting | no | (F) What is early stopping? | — |

### M4 Evaluation metrics
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.accuracy | Accuracy and when it misleads | B | ml.regression-vs-classification | no | (F) Why is accuracy a bad metric for imbalanced data? (F) 99% accuracy with 1% positives: good model? | — |
| ml.confusion-matrix | Confusion matrix (TP, FP, TN, FN) | B | ml.accuracy | yes | (F) What is a confusion matrix? (F) Define false positive vs false negative. | — |
| ml.precision-recall | Precision and recall | B | ml.confusion-matrix | yes | (F) Precision vs recall? (F) When is recall more important than precision? | — |
| ml.f1-score | F1 score | B | ml.precision-recall | no | (F) What is F1 and why a harmonic mean? | — |
| ml.decision-threshold | Decision threshold and the precision-recall tradeoff | B | ml.precision-recall | yes | (F) How does changing the threshold affect precision and recall? | — |
| ml.roc-curve | ROC curve, AUC and the PR curve | I | ml.decision-threshold | yes | (F) What is ROC AUC? (F) What does AUC = 0.5 mean? (M) ROC vs PR curve for imbalanced data? | — |
| ml.mse-mae-rmse | MAE, MSE, RMSE | B | ml.loss-function | no | (F) MAE vs MSE vs RMSE? (F) Which is more sensitive to outliers? | — |
| ml.r-squared | R-squared | I | ml.mse-mae-rmse | no | (F) What does R-squared mean? (M) Can R-squared be negative? | — |
| ml.choosing-a-metric | Choosing a metric from business cost | I | ml.f1-score, ml.mse-mae-rmse | no | (F) Cancer screening vs spam filter: which metric? (M) Offline metric vs business metric? | — |

### M5 Linear models and gradient descent
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.linear-regression | Linear regression and least squares | B | ml.loss-function, ml.mse-mae-rmse | yes | (F) Explain linear regression. (F) What do the coefficients mean? (F) Why squared error? | — |
| ml.gradient-descent | Gradient descent | B | ml.loss-function, ml.slope-and-derivative | yes | (F) What is gradient descent? (F) Why does it need the gradient? | — |
| ml.learning-rate | Learning rate and schedules | B | ml.gradient-descent | yes | (F) What happens if the learning rate is too high or too low? (M) Why decay it over time? | — |
| ml.batch-vs-sgd | Batch, stochastic and mini-batch gradient descent | I | ml.gradient-descent | yes | (F) Batch vs SGD vs mini-batch? (M) Effect of a larger batch size? | — |
| ml.local-minima-saddles | Local minima, saddle points and convexity | I | ml.gradient-descent | yes | (F) Does gradient descent always find the best answer? (M) Convex vs non-convex? | — |
| ml.linear-regression-assumptions | Linear regression assumptions and multicollinearity | I | ml.linear-regression | no | (F) What are the assumptions of linear regression? (M) What is multicollinearity? | — |
| ml.logistic-regression | Logistic regression | B | ml.linear-regression, ml.vectors-and-dot-product | yes | (F) Why is it called regression if it classifies? (F) What does the sigmoid do? (M) How do you read a coefficient? | — |
| ml.log-loss | Log loss (cross-entropy) | I | ml.logistic-regression, ml.decision-threshold | no | (F) Why log loss rather than accuracy for training? (M) Why not MSE for logistic regression? | — |
| ml.softmax-regression | Softmax, multi-class outputs and matching loss | I | ml.log-loss | no | (F) Sigmoid vs softmax? (F) Which output and loss for binary, multi-class and regression? | — |
| ml.l1-l2-regularization | L1 vs L2 regularization (Ridge, Lasso, Elastic Net) | B | ml.regularization-intuition, ml.linear-regression | yes | (F) Difference between L1 and L2? (F) Lasso vs Ridge? (M) Which gives sparse weights and why? | — |

### M6 Trees and ensembles
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.decision-tree | Decision trees (classification and regression) | B | ml.regression-vs-classification | yes | (F) How does a decision tree work? (F) How does a tree predict a number? | — |
| ml.gini-entropy | Gini impurity and entropy / information gain | I | ml.decision-tree | yes | (F) How does a tree pick a split? (F) Gini vs entropy? | — |
| ml.tree-overfitting | Tree depth, pruning and overfitting | B | ml.decision-tree, ml.overfitting | yes | (F) Why do trees overfit and how do you control it? | — |
| ml.ensemble-idea | Why ensembles work (wisdom of crowds) | B | ml.bias-variance | yes | (F) Why does combining models help? | — |
| ml.bagging | Bagging, bootstrap sampling and out-of-bag error | B | ml.ensemble-idea | yes | (F) What is bagging? (F) What is bootstrap sampling? (M) What is the OOB score? | — |
| ml.random-forest | Random forest | B | ml.bagging, ml.decision-tree | yes | (F) How does a random forest work? (F) How is it different from one tree? | — |
| ml.feature-importance | Feature importance (impurity, permutation) | I | ml.random-forest | no | (F) How do you find the most important features? (S) Pitfalls of impurity importance? | — |
| ml.boosting | Boosting (sequential weak learners, AdaBoost idea) | B | ml.ensemble-idea | yes | (F) What is boosting? (F) Bagging vs boosting? | — |
| ml.gradient-boosting | Gradient boosting | I | ml.boosting, ml.gradient-descent | yes | (F) How does gradient boosting work at a high level? (M) What does each new tree fit? | — |
| ml.xgboost-lightgbm | XGBoost / LightGBM / CatBoost in practice | I | ml.gradient-boosting | no | (F) Why do boosted trees win on tabular data? (M) Key hyperparameters? | — |

### M7 Other classic models
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.knn | k-nearest neighbours | B | ml.regression-vs-classification | yes | (F) How does kNN work? (F) How do you choose k? | — |
| ml.distance-metrics | Distance metrics (Euclidean, Manhattan, cosine) | B | ml.knn, ml.vectors-and-dot-product | no | (F) Euclidean vs cosine distance? | — |
| ml.bayes-rule | Bayes' rule for ML | B | ml.probability-basics | no | (F) State Bayes' theorem. (F) Worked example: disease test with a rare disease. | — |
| ml.naive-bayes | Naive Bayes | I | ml.bayes-rule | yes | (F) Why is it called naive? (F) Where is it used? | — |
| ml.svm-margin | SVM: maximum-margin classifier | I | ml.logistic-regression | yes | (F) What is a support vector? (F) What is the margin? | — |
| ml.kernel-trick | Kernel trick and soft margin (C, gamma) | I | ml.svm-margin | yes | (F) Why can an SVM classify data that is not linearly separable? (M) Effect of C and gamma? | — |

### M8 Unsupervised learning
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.kmeans | k-means clustering | B | ml.unsupervised-learning, ml.distance-metrics | yes | (F) How does k-means work? (F) k-means vs kNN? | — |
| ml.choosing-k | Choosing k and k-means limits | I | ml.kmeans | no | (F) What is the elbow method? (M) When does k-means fail? | — |
| ml.hierarchical-clustering | Hierarchical clustering | I | ml.kmeans | no | (F) k-means vs hierarchical clustering? | — |
| ml.dbscan | DBSCAN | I | ml.kmeans | yes | (F) What is density-based clustering? (M) DBSCAN vs k-means? | — |
| ml.pca | PCA and explained variance | I | ml.curse-of-dimensionality, ml.mean-variance-normal | yes | (F) What is PCA and why use it? (F) How do you choose the number of components? | — |
| ml.anomaly-detection | Anomaly detection (z-score, isolation forest) | I | ml.unsupervised-learning, ml.mean-variance-normal | no | (F) What is an anomaly? (M) How would you detect fraud with few labels? | — |

### M9 Feature engineering and data preparation
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.missing-values | Handling missing values | B | ml.outliers-and-noise | no | (F) How do you handle missing data? | — |
| ml.categorical-encoding | One-hot, label and ordinal encoding | B | ml.features-and-labels | yes | (F) One-hot vs label encoding? (F) What if a category has many values? | — |
| ml.feature-scaling | Scaling: standardization, min-max and log transforms | B | ml.mean-variance-normal | yes | (F) Normalization vs standardization? (F) Which models need scaling? (M) Why log-transform a feature? | — |
| ml.feature-creation | Feature engineering: interactions, aggregates, dates | I | ml.features-and-labels | no | (F) What is feature engineering? Give examples. | — |
| ml.text-features-basics | Text to numbers: bag of words and TF-IDF | I | ml.features-and-labels | no | (F) What is TF-IDF? (F) Bag of words limitations? | — |
| ml.feature-selection | Feature selection: filter, wrapper, embedded | I | ml.l1-l2-regularization | no | (F) Feature selection vs dimensionality reduction? | — |
| ml.data-leakage | Data leakage | B | ml.train-test-split | yes | (F) What is data leakage? (F) Why is scaling before the split leakage? | — |
| ml.pipelines | Preprocessing pipelines (fit on train only) | I | ml.data-leakage, ml.feature-scaling | no | (F) Why use a pipeline? (M) fit vs transform? | — |

### M10 Model selection and practical pitfalls
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.cross-validation | k-fold cross-validation | B | ml.validation-set | yes | (F) What is k-fold cross-validation and why use it? | — |
| ml.cv-variants | Stratified, group and time-series CV | I | ml.cross-validation, ml.iid-assumption | no | (F) Why stratify a split? (M) Which CV for time series? (M) Why group k-fold? | — |
| ml.grid-random-search | Grid vs random search and tuning | I | ml.model-parameters, ml.cross-validation | yes | (F) What is a hyperparameter and how do you tune it? (F) Grid vs random search? | — |
| ml.imbalanced-data | Imbalanced classes: weights, resampling, SMOTE | B | ml.precision-recall | no | (F) How do you handle imbalanced data? (F) What is SMOTE? | — |
| ml.error-analysis | Error analysis: what to try when a model underperforms | I | ml.confusion-matrix, ml.learning-curves | no | (F) Model is poor; what do you try first? (M) Good offline but bad in production; why? | — |

### M11 Neural networks
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.neuron | The artificial neuron (weighted sum + activation) | B | ml.logistic-regression | yes | (F) What is an artificial neuron? | — |
| ml.perceptron-xor | Perceptron and why one neuron is not enough (XOR) | B | ml.neuron | yes | (F) What is a perceptron? (M) Why can't a single perceptron learn XOR? | — |
| ml.layers-mlp | Layers, hidden units, the MLP and the forward pass | B | ml.neuron | yes | (F) What is a multilayer perceptron? (F) What do hidden layers do? (F) What is the forward pass? | — |
| ml.activation-functions | Activation functions (sigmoid, tanh, ReLU) | B | ml.layers-mlp | yes | (F) Why do we need activation functions? (F) Why ReLU over sigmoid? | — |
| ml.chain-rule | Chain rule and computation graphs | B | ml.gradient-descent | yes | (F) What role does the chain rule play in neural networks? | — |
| ml.backpropagation | Backpropagation | B | ml.layers-mlp, ml.chain-rule | yes | (F) Explain backpropagation. (F) Forward vs backward pass? | — |
| ml.training-loop | The training loop: epoch, batch, iteration | B | ml.backpropagation, ml.batch-vs-sgd | yes | (F) Epoch vs batch vs iteration? | — |
| ml.vanishing-exploding-gradients | Vanishing and exploding gradients | I | ml.backpropagation, ml.activation-functions | yes | (F) What is the vanishing gradient problem? (M) How do you fix it? | — |
| ml.weight-initialization | Weight initialization (Xavier / He) | I | ml.vanishing-exploding-gradients | no | (F) Why not initialize all weights to zero? | — |

### M12 Training deep networks
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.adaptive-optimizers | Optimizers: momentum, RMSProp and Adam | I | ml.batch-vs-sgd | yes | (F) What is an optimizer? (F) SGD vs Adam? (M) What does momentum do? | — |
| ml.lr-schedules | Learning-rate schedules and warmup | I | ml.learning-rate, ml.adaptive-optimizers | no | (F) Why change the learning rate during training? | — |
| ml.dropout | Dropout | B | ml.overfitting, ml.layers-mlp | yes | (F) What is dropout? (F) Is dropout used at inference? | — |
| ml.batch-norm | Batch normalization | I | ml.feature-scaling, ml.layers-mlp | yes | (F) What is batch norm and why does it help? (M) Batch norm train vs eval? | — |
| ml.layer-norm | Layer normalization vs batch norm | I | ml.batch-norm | no | (F) Batch norm vs layer norm? | — |
| ml.weight-decay-dl | Weight decay and data augmentation for deep nets | I | ml.l1-l2-regularization, ml.dropout | no | (F) How do you reduce overfitting in a neural net? (F) What is data augmentation? | — |
| ml.debugging-training | Debugging a network that won't train | I | ml.training-loop, ml.learning-rate | no | (F) Loss is not decreasing; what do you check? (M) Loss is NaN? | — |
| ml.gpu-and-frameworks | Why GPUs, tensors and autograd frameworks | B | ml.layers-mlp | no | (F) Why are GPUs used for deep learning? (F) What is a tensor? | — |
| ml.dl-vs-classic | Choosing a model: classic ML vs deep learning | I | ml.random-forest, ml.logistic-regression, ml.knn, ml.layers-mlp | no | (F) Deep learning vs traditional ML? (F) How do you choose a model for tabular data? (M) Why do GBDTs often beat NNs on tables? | — |

### M13 Convolutional networks
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.images-as-tensors | Images as numbers; why MLPs struggle on images | B | ml.layers-mlp | yes | (F) Why not feed an image into a plain MLP? (F) How is an image stored as numbers? | — |
| ml.convolution | Convolution and filters | B | ml.images-as-tensors | yes | (F) What does a convolution layer do? (F) What is a filter/kernel? | — |
| ml.stride-padding | Stride, padding and output size | B | ml.convolution | no | (F) How do you compute the output size of a conv layer? | — |
| ml.pooling | Pooling | B | ml.convolution | yes | (F) What does max pooling do? | — |
| ml.cnn-architecture | CNN architecture: conv-pool-dense, feature hierarchies | B | ml.pooling | yes | (F) Walk through a CNN. (M) Why do CNNs have fewer parameters than MLPs? | — |
| ml.resnet-skip | Skip connections and ResNet | I | ml.cnn-architecture, ml.vanishing-exploding-gradients | yes | (F) What is a residual connection? (M) Why do residual connections help? | — |
| ml.transfer-learning | Transfer learning and fine-tuning a pretrained CNN | I | ml.cnn-architecture | no | (F) What is transfer learning and when would you use it? | — |

### M14 Sequences (boundary with genai)
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.rnn | Recurrent neural networks | I | ml.layers-mlp, ml.backpropagation | yes | (F) Why can't an MLP handle sequences well? (F) How does an RNN work? (F) What is the hidden state? | — |
| ml.bptt-vanishing | Backprop through time and long-range forgetting | I | ml.rnn, ml.vanishing-exploding-gradients | yes | (F) Why do RNNs struggle with long sequences? | — |
| ml.lstm-gru | LSTM and GRU | I | ml.bptt-vanishing | yes | (F) How does LSTM solve the vanishing gradient problem? (M) LSTM vs GRU? | — |
| ml.word-embeddings | Embeddings: words (and items) as vectors | I | ml.layers-mlp, ml.distance-metrics | yes | (F) What is an embedding? (F) Embeddings vs one-hot? | — |
| ml.seq2seq-attention-intro | Seq2seq and the limits of RNNs (hand-off to attention) | A | ml.lstm-gru, ml.word-embeddings | no | (M) Why was attention introduced? | — |

### M15 Experimentation
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.hypothesis-testing | Hypothesis tests, p-values and power | I | ml.mean-variance-normal, ml.probability-basics | yes | (F) What does a p-value mean? (F) Null vs alternative hypothesis? (F) Type I vs type II error? (M) What is statistical power? | — |
| ml.ab-test-basics | A/B testing basics: control, treatment, randomization | I | ml.hypothesis-testing | yes | (F) What is an A/B test? (F) Why randomize? | — |
| ml.offline-vs-online-eval | Offline metrics vs online experiments | I | ml.ab-test-basics, ml.choosing-a-metric | no | (F) Why can a better offline metric still fail online? (M) Model AUC improved; how do you decide to ship? | — |

### M16 ML in practice
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.model-serving-basics | Training vs inference; batch vs real-time serving | I | ml.ml-workflow | no | (F) Training vs inference? (M) Batch vs online prediction? | — |
| ml.data-drift | Data drift and concept drift | I | ml.model-serving-basics | no | (F) What is model drift? (M) How do you monitor it? | — |

## Questions-only items
IDs are `ml.q.<slug>`. These carry fresher questions with no concept of their own (explanations live in the concepts named).
- ml.q.parameter-vs-hyperparameter — Parameter vs hyperparameter? (see ml.model-parameters, ml.grid-random-search)
- ml.q.generative-vs-discriminative — Generative vs discriminative models?
- ml.q.correlation-vs-causation — Correlation vs causation; give an example where they differ.
- ml.q.bagging-vs-boosting — Bagging vs boosting: which reduces variance, which bias?
- ml.q.random-forest-vs-tree — Why is a random forest better than one decision tree?
- ml.q.multiclass-averaging — Macro vs micro vs weighted averaging of F1?
- ml.q.stratified-split — Why stratify a train/test split?
- ml.q.type1-vs-type2 — Type I vs type II error and false positives/negatives.
- ml.q.bootstrap-vs-cv — Bootstrap vs cross-validation?
- ml.q.generalization-gap — What is the generalization gap and how do you shrink it?
- ml.q.when-not-to-use-ml — When should you not use machine learning?
- ml.q.parametric-vs-nonparametric — Parametric vs non-parametric models?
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
