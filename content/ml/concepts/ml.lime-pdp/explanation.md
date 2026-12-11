**LIME** and **partial dependence plots** look inside a model you cannot read directly. LIME explains **one** prediction by zooming in around it. A partial dependence plot shows **one feature's** average effect across all the data.

Why care: interviewers ask how you would explain a model, and where each tool misleads.

**LIME: fit a simple model nearby.** LIME stands for Local Interpretable Model-agnostic Explanations. It works on any model, because it only asks for predictions. To explain one input:
1. Make many slightly changed copies of the input.
2. Ask the model to predict each copy.
3. Weight each copy by how close it is to the original.
4. Fit a simple **linear model** to those weighted points.

The linear model's slopes are the explanation: near this input, which features push the prediction up or down, and by how much. The explanation is **local**. Another input, where the model curves the other way, can get the opposite slope. Weakness: the answer depends on how copies are sampled and how "close" is defined, so it can vary between runs.

**Partial dependence: sweep one feature.** A partial dependence plot (PDP) answers "on average, how does the prediction change as this feature changes?" For each value v of the feature:
1. Set that feature to v in **every** row of the data, leaving the other features as they are.
2. Predict every row and take the average. Plot the averages against v.

**Where a PDP misleads.**
- **Effects cancel.** Illustrative: in a sales model, warmer weather raises ice cream sales and lowers hot soup sales. Averaged over both products, the PDP for temperature is **flat**, even though the model depends on temperature heavily. Drawing one line per row, called individual conditional expectation (ICE) curves, reveals the hidden split.
- **Correlated features.** Setting a house's size to 300 m² while keeping its one room creates rows that never occur, where the model is guessing.

**LIME vs SHAP.** Both explain single predictions. SHAP values add up exactly to the prediction minus the average and follow fair-sharing rules. LIME is an approximate local fit with no such guarantee, but it is simple.

> "LIME explains one prediction by fitting a weighted linear model to perturbed samples around it. A PDP sets one feature to each value for every row and averages the predictions. PDPs mislead when effects cancel across rows or features are correlated; ICE curves help."
