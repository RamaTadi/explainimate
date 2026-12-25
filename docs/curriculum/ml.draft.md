# Machine Learning + classic Deep Learning (prefix `ml`) — curriculum draft

## Audience & scope
- Serves a complete fresher (comfortable with basic Python, high-school algebra) who must reach interview-ready on classic ML and deep learning, plus 1-4 yr engineers facing "difference between X and Y" and "how would you debug this model" rounds.
- Math is introduced only as intuition (slope, average, probability as frequency); no derivations beyond what a whiteboard answer needs (e.g. gradient step, backprop chain rule on a tiny net).
- Included: supervised/unsupervised basics, evaluation, generalization, linear/tree/ensemble/SVM/kNN/NB models, clustering, PCA, feature engineering, validation, gradient descent, MLPs, backprop, CNNs, RNN/LSTM, optimizers, normalization, regularization in DL, A/B testing basics, light model-in-production concepts.
- Deliberately excluded: transformers, attention, LLMs, fine-tuning, RLHF, diffusion (genai domain); reinforcement learning, GANs, graph NNs, Bayesian nonparametrics, causal inference theory, research-level optimization.
- `content/ml/` currently holds only `domain.json` (zero concepts), so there is nothing to map or preserve; every "maps to existing" is "—". Pandas/NumPy mechanics belong to the Python/data domain; stats basics (mean, variance, distributions, hypothesis test p-value) are listed as boundary prerequisites below.
- Domain `softTarget` in `domain.json` says 500 concepts / 500 questions; this draft proposes 140 concepts and recommends lowering that target (see Counts).

## Learning path
- M1 What is ML: what learning means, the vocabulary, and the main problem types.
- M2 Data and the evaluation setup: features, labels, train/validation/test splits, and the basic workflow.
- M3 Generalization: overfitting, underfitting, bias vs variance, regularization intuition.
- M4 Evaluation metrics: accuracy, confusion matrix, precision/recall/F1, ROC/AUC, regression metrics.
- M5 Linear models and gradient descent: linear and logistic regression, loss, gradient descent, L1/L2.
- M6 Trees and ensembles: decision trees, bagging, random forest, boosting, XGBoost-style models.
- M7 Other classic supervised models: kNN, naive Bayes, SVM, and how to choose.
- M8 Unsupervised learning: clustering, PCA, anomaly detection, similarity.
- M9 Feature engineering and data preparation: encoding, scaling, missing values, selection.
- M10 Model selection and practical pitfalls: cross-validation, tuning, imbalance, leakage, debugging.
- M11 Neural networks: neuron, layers, activations, loss, forward pass, backprop.
- M12 Training deep networks: optimizers, initialization, normalization, dropout, training loop and debugging.
- M13 Convolutional networks: convolution, pooling, architectures, transfer learning.
- M14 Sequences: RNN, vanishing gradients, LSTM/GRU, embeddings (stop at the transformer boundary).
- M15 Experimentation: A/B testing basics and metrics.
- M16 ML in practice: pipelines, drift, deployment basics.

## Concepts
Question tags: F = fresher, M = mid, S = senior. Level: B/I/A. "Boundary" prerequisites from outside the domain are written as `stats.*`/`py.*` placeholders for the other agents to reconcile.

### M1 What is ML
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.what-is-ml | What is machine learning | B | — | yes | (F) What is machine learning and how does it differ from traditional programming? | — |
| ml.model-parameters | A model, its parameters and "learning" | B | ml.what-is-ml | no | (F) What does it mean for a model to "learn"? | — |
| ml.supervised-learning | Supervised learning | B | ml.what-is-ml | yes | (F) Supervised vs unsupervised learning? (F) Give an example of each. | — |
| ml.unsupervised-learning | Unsupervised learning | B | ml.what-is-ml | no | (F) What is unsupervised learning and where is it used? | — |
| ml.regression-vs-classification | Regression vs classification | B | ml.supervised-learning | no | (F) Difference between regression and classification? (F) Is predicting house price classification? | — |
| ml.features-and-labels | Features, labels and examples | B | ml.supervised-learning | yes | (F) What are features and labels? | — |
| ml.ml-workflow | The ML project workflow end to end | B | ml.features-and-labels | no | (F) Walk me through steps of an ML project. | — |

### M2 Data and the evaluation setup
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.train-test-split | Train/test split | B | ml.features-and-labels | yes | (F) Why do we split data into train and test? (F) What is a test set for? | — |
| ml.validation-set | Training, validation and test sets | B | ml.train-test-split | no | (F) Difference between validation and test set? | — |
| ml.loss-function | Loss function | B | ml.model-parameters | yes | (F) What is a loss function? (F) Loss function vs metric? | — |
| ml.baseline-model | Baselines and sanity checks | B | ml.ml-workflow | no | (F) Why start with a simple baseline? | — |
| ml.data-quality | Data quality: noise, outliers, bad labels | B | ml.features-and-labels | no | (F) How do you handle outliers? | — |
| ml.sampling-and-bias | Sampling, representativeness and selection bias | I | ml.train-test-split | no | (M) Training data is not representative of production; what happens? | — |
| ml.iid-assumption | The i.i.d. assumption and time-aware splits | I | ml.train-test-split | yes | (M) How would you split time-series data? | — |
| ml.stratified-split | Stratified splitting | I | ml.train-test-split | no | (F) Why stratify a split? | — |
| ml.curse-of-dimensionality | Curse of dimensionality | I | ml.features-and-labels | no | (M) What is the curse of dimensionality? | — |

### M3 Generalization
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.overfitting | Overfitting | B | ml.train-test-split, ml.loss-function | yes | (F) What is overfitting and how do you detect it? (F) How do you prevent it? | — |
| ml.underfitting | Underfitting | B | ml.overfitting | yes | (F) Overfitting vs underfitting? | — |
| ml.model-complexity | Model complexity and capacity | B | ml.overfitting | yes | (F) How does model complexity affect error? | — |
| ml.learning-curves | Reading learning curves | I | ml.overfitting | yes | (M) What do learning curves tell you? (M) Would more data help here? | — |
| ml.bias-variance | Bias and variance | B | ml.underfitting, ml.overfitting | yes | (F) Explain the bias-variance tradeoff. (F) High bias vs high variance symptoms? | — |
| ml.regularization-intuition | Regularization: why penalize complexity | B | ml.overfitting | yes | (F) What is regularization and why is it used? | — |
| ml.early-stopping | Early stopping | I | ml.overfitting | yes | (F) What is early stopping? | — |
| ml.more-data-vs-better-model | More data vs better model vs better features | I | ml.learning-curves | no | (M) Model underperforms; what do you try first? | — |

### M4 Evaluation metrics
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.accuracy | Accuracy and when it misleads | B | ml.regression-vs-classification | no | (F) Why is accuracy a bad metric for imbalanced data? | — |
| ml.confusion-matrix | Confusion matrix (TP, FP, TN, FN) | B | ml.accuracy | yes | (F) What is a confusion matrix? (F) Define false positive vs false negative. | — |
| ml.precision-recall | Precision and recall | B | ml.confusion-matrix | yes | (F) Precision vs recall? (F) When is recall more important than precision? | — |
| ml.f1-score | F1 score | B | ml.precision-recall | no | (F) What is F1 and why harmonic mean? | — |
| ml.decision-threshold | Decision threshold and the precision-recall tradeoff | B | ml.precision-recall | yes | (F) How does changing the threshold affect precision and recall? | — |
| ml.roc-curve | ROC curve and AUC | I | ml.decision-threshold | yes | (F) What is ROC AUC? (M) What does AUC = 0.5 mean? | — |
| ml.pr-curve | Precision-recall curve vs ROC | I | ml.roc-curve | yes | (M) ROC vs PR curve for imbalanced data? | — |
| ml.multiclass-metrics | Multi-class metrics: macro, micro, weighted | I | ml.f1-score | no | (M) Macro vs micro averaging? | — |
| ml.mse-mae-rmse | MAE, MSE, RMSE | B | ml.loss-function | no | (F) MAE vs MSE vs RMSE? (F) Which is more sensitive to outliers? | — |
| ml.r-squared | R-squared | I | ml.mse-mae-rmse | no | (F) What does R-squared mean? (M) Can R-squared be negative? | — |
| ml.log-loss | Log loss (cross-entropy) as a metric | I | ml.decision-threshold | no | (M) Why log loss rather than accuracy? | — |
| ml.choosing-a-metric | Choosing a metric from business cost | I | ml.precision-recall, ml.mse-mae-rmse | no | (F) Cancer screening vs spam filter: which metric? (M) Offline metric vs business metric? | — |

### M5 Linear models and gradient descent
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.linear-regression | Linear regression | B | ml.loss-function, ml.mse-mae-rmse | yes | (F) Explain linear regression. (F) What does the line/coefficients mean? | — |
| ml.least-squares | Least squares: fitting by minimizing squared error | B | ml.linear-regression | no | (F) Why squared error? | — |
| ml.gradient-descent | Gradient descent | B | ml.loss-function | yes | (F) What is gradient descent? (F) Why does it need the gradient? | — |
| ml.learning-rate | Learning rate | B | ml.gradient-descent | yes | (F) What happens if the learning rate is too high/low? | — |
| ml.batch-vs-sgd | Batch, stochastic and mini-batch gradient descent | I | ml.gradient-descent | yes | (F) Batch vs SGD vs mini-batch? | — |
| ml.local-minima-saddles | Local minima, saddle points and convexity | I | ml.gradient-descent | yes | (M) Does gradient descent find the global minimum? (M) Convex vs non-convex? | — |
| ml.linear-regression-assumptions | Linear regression assumptions and multicollinearity | I | ml.linear-regression | no | (M) Assumptions of linear regression? (M) What is multicollinearity? | — |
| ml.polynomial-regression | Polynomial features and nonlinearity | I | ml.linear-regression, ml.model-complexity | no | (F) How can a linear model fit a curve? | — |
| ml.logistic-regression | Logistic regression | B | ml.linear-regression | yes | (F) Why is it called regression if it classifies? (F) What does the sigmoid do? | — |
| ml.logistic-loss | Cross-entropy loss for classification | I | ml.logistic-regression, ml.log-loss | no | (M) Why not MSE for logistic regression? | — |
| ml.softmax-regression | Softmax and multi-class classification | I | ml.logistic-regression | no | (F) Sigmoid vs softmax? | — |
| ml.l1-l2-regularization | L1 vs L2 regularization | B | ml.regularization-intuition, ml.linear-regression | yes | (F) Difference between L1 and L2? (F) Which gives sparse weights and why? | — |
| ml.ridge-lasso-elasticnet | Ridge, Lasso and Elastic Net | I | ml.l1-l2-regularization | no | (F) Lasso vs Ridge? (M) When Elastic Net? | — |
| ml.interpreting-coefficients | Interpreting linear and logistic coefficients | I | ml.logistic-regression | no | (M) How do you interpret a coefficient / odds ratio? | — |

### M6 Trees and ensembles
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.decision-tree | Decision trees | B | ml.regression-vs-classification | yes | (F) How does a decision tree work? | — |
| ml.gini-entropy | Gini impurity and entropy / information gain | I | ml.decision-tree | yes | (F) How does a tree pick a split? (F) Gini vs entropy? | — |
| ml.tree-overfitting | Tree depth, pruning and overfitting | B | ml.decision-tree, ml.overfitting | yes | (F) Why do trees overfit and how do you control it? | — |
| ml.regression-trees | Regression trees | I | ml.decision-tree | no | (M) How does a tree predict a number? | — |
| ml.ensemble-idea | Why ensembles work (wisdom of crowds) | B | ml.bias-variance | yes | (F) Why does combining models help? | — |
| ml.bagging | Bagging and bootstrap sampling | B | ml.ensemble-idea | yes | (F) What is bagging? (F) What is bootstrap sampling? | — |
| ml.random-forest | Random forest | B | ml.bagging, ml.decision-tree | yes | (F) How does a random forest work? (F) How is it different from one tree? | — |
| ml.oob-error | Out-of-bag error | I | ml.bagging | no | (M) What is OOB score? | — |
| ml.feature-importance | Feature importance (impurity, permutation) | I | ml.random-forest | no | (M) How do you get feature importance? (S) Pitfalls of impurity importance? | — |
| ml.boosting | Boosting idea (sequential weak learners) | B | ml.ensemble-idea | yes | (F) What is boosting? (F) Bagging vs boosting? | — |
| ml.adaboost | AdaBoost | I | ml.boosting | no | (M) How does AdaBoost reweight samples? | — |
| ml.gradient-boosting | Gradient boosting | I | ml.boosting, ml.gradient-descent | yes | (M) How does gradient boosting work? (M) What does each new tree fit? | — |
| ml.xgboost-lightgbm | XGBoost / LightGBM / CatBoost in practice | I | ml.gradient-boosting | no | (M) Why do boosted trees win on tabular data? (M) Key hyperparameters? | — |
| ml.bagging-vs-boosting | Bagging vs boosting: bias and variance view | I | ml.random-forest, ml.gradient-boosting | no | (F) Bagging vs boosting; which reduces variance, which bias? | — |

### M7 Other classic models
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.knn | k-nearest neighbours | B | ml.regression-vs-classification | yes | (F) How does kNN work? (F) How do you choose k? | — |
| ml.distance-metrics | Distance metrics (Euclidean, Manhattan, cosine) | B | ml.knn | no | (F) Euclidean vs cosine distance? | — |
| ml.bayes-rule | Bayes' rule and conditional probability for ML | B | stats.probability-basics | no | (F) State Bayes' theorem. | — |
| ml.naive-bayes | Naive Bayes | I | ml.bayes-rule | yes | (F) Why is it called naive? (F) Where is it used? | — |
| ml.svm-margin | SVM: maximum-margin classifier | I | ml.logistic-regression | yes | (F) What is a support vector? What is the margin? | — |
| ml.kernel-trick | Kernel trick and soft margin (C parameter) | I | ml.svm-margin | yes | (M) What is the kernel trick? (M) Effect of C and gamma? | — |
| ml.model-choice | Which model when (decision guide) | I | ml.random-forest, ml.logistic-regression, ml.knn | no | (M) How would you choose between logistic regression, RF and a neural net on tabular data? | — |

### M8 Unsupervised learning
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.kmeans | k-means clustering | B | ml.unsupervised-learning, ml.distance-metrics | yes | (F) How does k-means work? (F) How do you choose k? | — |
| ml.choosing-k | Choosing k: elbow and silhouette | I | ml.kmeans | no | (F) What is the elbow method? | — |
| ml.kmeans-limits | k-means limitations and initialization | I | ml.kmeans | no | (M) When does k-means fail? | — |
| ml.hierarchical-clustering | Hierarchical clustering | I | ml.kmeans | no | (F) k-means vs hierarchical? | — |
| ml.dbscan | DBSCAN | I | ml.kmeans | yes | (M) DBSCAN vs k-means? | — |
| ml.pca | Principal component analysis | I | ml.curse-of-dimensionality | yes | (F) What is PCA and why use it? (F) What do principal components represent? | — |
| ml.pca-variance | Explained variance and choosing components | I | ml.pca | no | (F) How do you choose number of components? (M) PCA vs feature selection? | — |
| ml.anomaly-detection | Anomaly detection (z-score, isolation forest) | I | ml.unsupervised-learning | yes | (M) How would you detect fraud/anomalies with few labels? | — |

### M9 Feature engineering and data prep
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.missing-values | Handling missing values | B | ml.data-quality | no | (F) How do you handle missing data? | — |
| ml.categorical-encoding | One-hot, label and ordinal encoding | B | ml.features-and-labels | yes | (F) One-hot vs label encoding? | — |
| ml.feature-scaling | Scaling: standardization and min-max | B | ml.features-and-labels | yes | (F) Normalization vs standardization? (F) Which models need scaling? | — |
| ml.outlier-handling | Outlier detection and treatment | I | ml.data-quality | no | (F) How do you handle outliers? | — |
| ml.skew-transforms | Skewed data and log transforms | I | ml.feature-scaling | no | (M) Why log-transform a feature? | — |
| ml.feature-creation | Feature engineering: interactions, aggregates, dates | I | ml.features-and-labels | no | (F) What is feature engineering? Give examples. | — |
| ml.text-features-basics | Text to numbers: bag of words and TF-IDF | I | ml.features-and-labels | no | (F) What is TF-IDF? | — |
| ml.feature-selection | Feature selection: filter, wrapper, embedded | I | ml.l1-l2-regularization | no | (F) Feature selection vs dimensionality reduction? | — |
| ml.data-leakage | Data leakage | B | ml.train-test-split | yes | (F) What is data leakage? (M) Example of leakage when scaling before the split? | — |
| ml.pipelines | Preprocessing pipelines (fit on train only) | I | ml.data-leakage, ml.feature-scaling | no | (M) Why use a pipeline? | — |

### M10 Model selection and practical pitfalls
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.cross-validation | k-fold cross-validation | B | ml.validation-set | yes | (F) What is k-fold cross-validation and why use it? | — |
| ml.cv-variants | Stratified, group and time-series CV | I | ml.cross-validation, ml.iid-assumption | no | (M) Which CV for time series? (M) Why group k-fold? | — |
| ml.hyperparameters | Parameters vs hyperparameters | B | ml.model-parameters | no | (F) Parameter vs hyperparameter? | — |
| ml.grid-random-search | Grid vs random search and Bayesian tuning | I | ml.hyperparameters, ml.cross-validation | yes | (F) Grid search vs random search? | — |
| ml.imbalanced-data | Imbalanced classes | B | ml.precision-recall | no | (F) How do you handle imbalanced data? | — |
| ml.resampling-smote | Over/under-sampling, SMOTE and class weights | I | ml.imbalanced-data | no | (F) What is SMOTE? (M) Class weights vs resampling? | — |
| ml.error-analysis | Error analysis and debugging a model | I | ml.confusion-matrix, ml.learning-curves | no | (M) Model does well offline but badly in production; why? | — |
| ml.correlation-vs-causation | Correlation vs causation in ML | I | ml.features-and-labels | no | (F) Correlation vs causation? | — |

### M11 Neural networks
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.neuron | The artificial neuron (weighted sum + activation) | B | ml.logistic-regression | yes | (F) What is an artificial neuron? | — |
| ml.perceptron-xor | Perceptron and why one neuron is not enough (XOR) | B | ml.neuron | yes | (M) Why can't a single perceptron learn XOR? | — |
| ml.layers-mlp | Layers, hidden units and the MLP | B | ml.neuron | yes | (F) What is a multilayer perceptron? (F) What do hidden layers do? | — |
| ml.activation-functions | Activation functions (sigmoid, tanh, ReLU) | B | ml.layers-mlp | yes | (F) Why do we need activation functions? (F) Why ReLU over sigmoid? | — |
| ml.universal-approximation | Why depth and nonlinearity help | I | ml.activation-functions | no | (M) Why does a deep network without activations collapse to linear? | — |
| ml.forward-pass | Forward pass and matrix shapes | B | ml.layers-mlp | no | (F) What is the forward pass? | — |
| ml.chain-rule | Chain rule and computation graphs | B | ml.gradient-descent | yes | (F) What is the chain rule's role in neural networks? | — |
| ml.backpropagation | Backpropagation | B | ml.forward-pass, ml.chain-rule | yes | (F) Explain backpropagation. (F) Forward vs backward pass? | — |
| ml.nn-loss-output | Output layers and losses (sigmoid/softmax + cross-entropy, MSE) | I | ml.softmax-regression, ml.layers-mlp | no | (F) Which loss/activation for binary, multi-class, regression? | — |
| ml.training-loop | The training loop: epoch, batch, iteration | B | ml.backpropagation, ml.batch-vs-sgd | yes | (F) Epoch vs batch vs iteration? | — |
| ml.vanishing-exploding-gradients | Vanishing and exploding gradients | I | ml.backpropagation, ml.activation-functions | yes | (F) What is the vanishing gradient problem? (M) How do you fix it? | — |
| ml.weight-initialization | Weight initialization (Xavier / He) | I | ml.vanishing-exploding-gradients | no | (M) Why not initialize all weights to zero? | — |

### M12 Training deep networks
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.momentum | Momentum | I | ml.batch-vs-sgd | yes | (M) What does momentum do? | — |
| ml.adaptive-optimizers | RMSProp and Adam | I | ml.momentum | yes | (F) How does Adam work, roughly? (M) SGD vs Adam? | — |
| ml.lr-schedules | Learning-rate schedules and warmup | I | ml.learning-rate, ml.adaptive-optimizers | no | (M) Why decay the learning rate? | — |
| ml.dropout | Dropout | B | ml.overfitting, ml.layers-mlp | yes | (F) What is dropout? (F) Is dropout used at inference? | — |
| ml.batch-norm | Batch normalization | I | ml.feature-scaling, ml.layers-mlp | yes | (F) What is batch norm and why does it help? (M) Batch norm train vs eval? | — |
| ml.layer-norm | Layer normalization vs batch norm | I | ml.batch-norm | no | (M) Batch norm vs layer norm? | — |
| ml.weight-decay-dl | Weight decay, data augmentation and other DL regularizers | I | ml.l1-l2-regularization, ml.dropout | no | (F) How do you reduce overfitting in a neural net? | — |
| ml.debugging-training | Debugging a network that won't train | I | ml.training-loop, ml.learning-rate | no | (M) Loss is not decreasing; what do you check? (M) Loss is NaN? | — |
| ml.batch-size-tradeoff | Batch size effects | I | ml.training-loop | no | (M) Effect of larger batch size? | — |
| ml.gpu-and-frameworks | Why GPUs, tensors and autograd frameworks | B | ml.forward-pass | no | (F) Why are GPUs used for deep learning? (F) What is a tensor? | — |
| ml.dl-vs-classic | When deep learning beats classic ML (and when not) | I | ml.model-choice, ml.layers-mlp | no | (F) Deep learning vs traditional ML? (M) Why do GBDTs often beat NNs on tabular data? | — |

### M13 Convolutional networks
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.images-as-tensors | Images as numbers; why MLPs struggle on images | B | ml.layers-mlp | yes | (F) Why not feed an image into a plain MLP? | — |
| ml.convolution | Convolution and filters | B | ml.images-as-tensors | yes | (F) What does a convolution layer do? (F) What is a filter/kernel? | — |
| ml.stride-padding | Stride, padding and output size | B | ml.convolution | no | (F) Output size of a conv layer? | — |
| ml.pooling | Pooling | B | ml.convolution | yes | (F) What does max pooling do? | — |
| ml.cnn-architecture | CNN architecture: conv-pool-dense, feature hierarchies | B | ml.pooling | yes | (F) Walk through a CNN. (M) Why do CNNs have fewer parameters than MLPs? | — |
| ml.resnet-skip | Skip connections and ResNet | I | ml.cnn-architecture, ml.vanishing-exploding-gradients | yes | (M) Why do residual connections help? | — |
| ml.transfer-learning | Transfer learning and fine-tuning a pretrained CNN | I | ml.cnn-architecture | no | (F) What is transfer learning? | — |
| ml.data-augmentation | Data augmentation | I | ml.overfitting | no | (F) What is data augmentation? | — |

### M14 Sequences (boundary with genai)
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.sequence-data | Sequence data and why order matters | B | ml.layers-mlp | no | (F) Why can't an MLP handle sequences well? | — |
| ml.rnn | Recurrent neural networks | I | ml.sequence-data, ml.backpropagation | yes | (F) How does an RNN work? (F) What is the hidden state? | — |
| ml.bptt-vanishing | Backprop through time and long-range forgetting | I | ml.rnn, ml.vanishing-exploding-gradients | yes | (M) Why do RNNs struggle with long sequences? | — |
| ml.lstm-gru | LSTM and GRU | I | ml.bptt-vanishing | yes | (F) How does LSTM solve vanishing gradients? (M) LSTM vs GRU? | — |
| ml.word-embeddings | Embeddings: words (and items) as vectors | I | ml.neuron, ml.distance-metrics | yes | (F) What is an embedding? (M) Embeddings vs one-hot? | — |
| ml.seq2seq-attention-intro | Seq2seq and the limits of RNNs (hand-off to attention) | A | ml.lstm-gru, ml.word-embeddings | no | (M) Why was attention introduced? | — |

### M15 Experimentation and A/B testing
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.ab-test-basics | A/B testing basics: control, treatment, randomization | I | stats.hypothesis-testing | yes | (F) What is an A/B test? (F) Why randomize? | — |
| ml.hypothesis-pvalue-ml | p-values, significance and power in experiments | I | ml.ab-test-basics | yes | (F) What does a p-value mean? (M) What is statistical power? | — |
| ml.offline-vs-online-eval | Offline metrics vs online experiments | I | ml.ab-test-basics, ml.choosing-a-metric | no | (M) Model improved AUC; how do you decide to ship? | — |

### M16 ML in practice
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| ml.model-serving-basics | Training vs inference; batch vs real-time serving | I | ml.ml-workflow | no | (F) Training vs inference? (M) Batch vs online prediction? | — |
| ml.data-drift | Data drift and concept drift | I | ml.model-serving-basics | no | (F) What is model drift? (M) How do you monitor it? | — |
| ml.fairness-basics | Fairness and bias in ML systems | I | ml.sampling-and-bias | no | (M) How can an ML model be biased? | — |

## Cut list
- Transformers, attention, BERT/GPT, LLMs, prompt engineering, RLHF, diffusion: genai domain (see boundary prerequisites).
- Reinforcement learning (Q-learning, policy gradients): rarely asked of freshers; only named in ml.semi-and-self-supervised.
- GANs, VAEs, autoencoders as standalone: generative/DL-research topics; autoencoders could be added as one concept later if reviewers want it (considered I-level, omitted for breadth control).
- Gaussian processes, Bayesian optimization math, MCMC, variational inference: advanced statistics.
- Causal inference (DAGs, uplift modeling, diff-in-diff): niche; correlation vs causation kept at basics.
- Recommender system algorithms (matrix factorization, collaborative filtering): belongs with system design / a separate recsys domain; only ranking metrics kept.
- Time-series forecasting models (ARIMA, Prophet): separate topic; only time-aware splits kept.
- Survival analysis, Cox regression, ordinal regression, GAMs, quantile regression: rare in generalist interviews.
- Detailed SVM duality / Lagrangians, kernel catalogue, LDA/QDA, Gaussian discriminant: math-heavy, low yield.
- CNN architecture history (LeNet, AlexNet, VGG, Inception, EfficientNet): trivia; ResNet only for the skip-connection idea.
- Object detection internals (YOLO, R-CNN, IoU/NMS), semantic segmentation (U-Net): overview only, one A-level item.
- Hyperparameter search libraries, MLflow, Kubeflow, feature stores, Kubernetes serving: MLOps/system-design domain.
- Math prerequisites (linear algebra, calculus, probability, hypothesis testing) as full concepts: assumed to live in a stats/math domain; listed as boundary prerequisites. If no such domain exists, add ~8 B-level math concepts (vectors/dot product, matrices, derivative, partial derivative, mean/variance, probability, normal distribution, expectation).
- Numeric-library how-tos (NumPy/pandas/scikit-learn/PyTorch API usage): tooling, not concepts; belong in Python/data domains.
- Naming each loss/activation variant (Leaky ReLU, GELU, Swish, Huber, hinge, focal): rarely asked; folded into activation/loss concepts as one-liners if needed.
- Mathematical derivations (backprop of softmax, bias-variance proof, PCA via eigen decomposition proofs): kept at intuition level; the senior error decomposition was trimmed (see Counts).
- Old `softTarget` of 500 concepts: not justified; ~125 is already a full fresher-to-mid ML syllabus.

## Counts
- Total concepts: 140 (within the 80-140 target; `domain.json` softTarget of 500 should be lowered to about 140).
- By level: B 62, I 77, A 1 (A is thin on purpose: senior depth is limited to the fresher-to-mid brief; add A items on request).
- anim yes: 69 (49%); anim no: 71.
- Existing content mapped: 0 (content/ml has no concepts yet).
- Trimmed during drafting to hit the target (reviewer may restore): ml.ab-pitfalls, ml.calibration, ml.cv-tasks, ml.discriminative-vs-generative, ml.gaussian-mixture, ml.gradient-clipping, ml.guardrail-metrics, ml.interpretability, ml.irreducible-error, ml.normal-equation, ml.occams-no-free-lunch, ml.parametric-vs-nonparametric, ml.ranking-metrics, ml.retraining, ml.sample-size, ml.semi-and-self-supervised, ml.stacking-voting, ml.target-encoding, ml.training-serving-skew, ml.tsne-umap.

## Questions-only items
Standalone fresher question items (no concept of their own); IDs follow `ml.q.<slug>`:
- ml.q.supervised-vs-unsupervised — What is the difference between supervised and unsupervised learning?
- ml.q.classification-vs-regression — Difference between classification and regression? Give an example of each.
- ml.q.parameter-vs-hyperparameter — What is the difference between a parameter and a hyperparameter?
- ml.q.bias-variance-symptoms — How do you tell high bias from high variance using train and validation error?
- ml.q.l1-vs-l2 — What is the difference between L1 and L2 regularization?
- ml.q.bagging-vs-boosting — What is the difference between bagging and boosting?
- ml.q.random-forest-vs-tree — Why is a random forest better than a single decision tree?
- ml.q.precision-vs-recall — Precision vs recall: give an example where each matters more.
- ml.q.accuracy-imbalanced — A model has 99 percent accuracy on a dataset with 1 percent positives. Is it good?
- ml.q.roc-vs-pr — ROC AUC vs precision-recall AUC: when do you prefer which?
- ml.q.normalization-vs-standardization — What is the difference between normalization and standardization?
- ml.q.one-hot-vs-label — One-hot encoding vs label encoding: when to use which?
- ml.q.batch-vs-sgd-vs-minibatch — Batch vs stochastic vs mini-batch gradient descent?
- ml.q.epoch-batch-iteration — What is the difference between epoch, batch and iteration?
- ml.q.sigmoid-vs-softmax — Sigmoid vs softmax: when is each used?
- ml.q.relu-vs-sigmoid — Why is ReLU preferred over sigmoid in hidden layers?
- ml.q.generative-vs-discriminative — Difference between generative and discriminative models?
- ml.q.pca-vs-feature-selection — PCA vs feature selection: what is the difference?
- ml.q.kmeans-vs-knn — Difference between k-means and k-nearest neighbours?
- ml.q.type1-vs-type2 — Type I vs type II error, and how they relate to false positives/negatives.
- ml.q.gini-vs-entropy — Gini impurity vs entropy for splitting?
- ml.q.train-vs-val-vs-test — Training vs validation vs test set: what is each used for?
- ml.q.cnn-vs-mlp — Why use a CNN instead of an MLP for images?
- ml.q.rnn-vs-lstm — RNN vs LSTM: what problem does LSTM solve?
- ml.q.dropout-train-vs-test — What does dropout do at training time vs inference time?
- ml.q.batchnorm-train-vs-eval — How does batch norm behave differently in training and evaluation?
- ml.q.leakage-example — Give an example of data leakage and how to prevent it.
- ml.q.handle-missing — How do you handle missing values?
- ml.q.handle-imbalance — Name three ways to handle imbalanced data.
- ml.q.when-not-to-use-ml — When should you not use machine learning?
- ml.q.bootstrap-vs-cv — Bootstrap vs cross-validation?
- ml.q.generalization-gap — What is the generalization gap and how do you shrink it?

## Boundary prerequisites (for the genai agent and math/stats domains)
- Needed by this domain from outside: stats.probability-basics, stats.hypothesis-testing, mean/variance/normal distribution, vectors and dot product, partial derivatives, basic Python/NumPy.
- Hand-off TO genai (genai should list these `ml.*` ids as prerequisites): ml.layers-mlp, ml.activation-functions, ml.backpropagation, ml.training-loop, ml.adaptive-optimizers, ml.lr-schedules, ml.layer-norm, ml.dropout, ml.weight-decay-dl, ml.word-embeddings, ml.rnn, ml.lstm-gru, ml.bptt-vanishing, ml.resnet-skip, ml.transfer-learning, ml.nn-loss-output (cross-entropy over a vocabulary), ml.seq2seq-attention-intro (ends where attention begins), ml.gpu-and-frameworks.
- genai owns: attention, transformers, tokenization, pretraining, fine-tuning/LoRA, RLHF, RAG, prompting, evaluation of LLMs.
