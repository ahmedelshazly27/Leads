import type { Post } from "./types";

export const hydraulics: Post = {
  slug: "temporal-confounding-hydraulic-benchmark",
  type: "Benchmark",
  date: "December 30, 2026",
  title: "Temporal confounding in a hydraulic condition monitoring benchmark",
  excerpt:
    "The row number of a measurement predicts the condition of an accumulator with 99.5% accuracy on a widely used hydraulic dataset. We derive that figure from the order in which the experiment was run, and show which conclusions the order permits and which it rules out.",
  img: "/sites/flexilab/img/insights/hydraulics.webp",
  alt: "Condition of cooler, accumulator, pump and valve over 2,205 cycles in recorded order",
  caption: "Component condition over the 2,205 cycles in recorded order. The number of setting changes is given at the right.",
  body: [
    {
      kind: "p",
      text: "Machine learning models for condition monitoring are developed on test rigs, where faults can be set deliberately. Changing a fault setting takes time, so settings are held for many cycles before the next change. The resulting data are ordered in long, uniform runs. If they are then divided at random into training and test sets, almost every test cycle has a neighbour in the training set that was recorded a minute earlier under identical conditions. This form of leakage is known in general terms, and Kapoor and Narayanan documented leakage in 17 scientific fields [1]. We quantify it for one dataset exactly, and then address the more difficult question of what remains when it is removed.",
    },
    { kind: "h", text: "The experiment" },
    {
      kind: "p",
      text: "The dataset was recorded on a hydraulic test rig at ZeMA in Saarbrücken [2]. The rig repeats a load cycle of 60 seconds while the condition of a cooler, a valve, a pump and an accumulator is set to one of three or four levels. There are 2,205 cycles with 17 sensor channels. In recorded order the cooler setting changes 2 times, the accumulator 11 times, the pump 36 times and the valve 144 times.",
    },
    { kind: "h", text: "Accuracy without sensors" },
    {
      kind: "p",
      text: "Consider a classifier that receives only the row number of a cycle and returns the label of the nearest row in the training set. Its accuracy can be derived. Let each row be assigned to the test set independently with probability $t$, and consider a boundary at which the label changes. A test row at distance $d$ from the first row with the other label ($d = 1, 2, \\ldots$) is at risk only if all rows closer than $d$ on both sides are also in the test set, which has probability $t^{2(d-1)}$. At distance $d$ there is one candidate with the other label and one with the correct label. The other one alone is available with probability $t(1-t)$, both with $(1-t)^2$, in which case the tie is broken at random, and neither with $t^2$, after which the situation is symmetrical and the error probability is again one half. The probability of an error is therefore",
    },
    { kind: "eq", tex: "e_d = t^{2(d-1)}\\Bigl[t(1-t)+\\tfrac12(1-t)^2+\\tfrac12 t^2\\Bigr] = \\tfrac12\\,t^{2(d-1)}" },
    {
      kind: "p",
      text: "because the bracket equals $\\tfrac12$ for every $t$. Summing over all distances and over both sides of the boundary gives $\\sum_d t^{2(d-1)} = 1/(1-t^2)$ expected errors per change of label. For $c$ changes in $N$ rows, with runs that are long compared with $1/(1-t)$, the accuracy is",
    },
    { kind: "eq", tex: "A = 1-\\frac{c}{N\\,(1-t^2)}" },
    {
      kind: "p",
      text: "It depends on nothing but the number of changes, the number of rows and the test fraction. Ten-fold validation corresponds to $t = 0.1$.",
    },
    {
      kind: "table",
      title: "Accuracy of the row number under random ten-fold validation",
      note: "Predicted by equation (2) and measured with a nearest-neighbour classifier.",
      head: ["Component", "Changes $c$", "Predicted", "Measured"],
      rows: [
        ["Cooler", "2", "99.9%", "99.9%"],
        ["Accumulator", "11", "99.5%", "99.5%"],
        ["Pump", "36", "98.4%", "98.5%"],
        ["Valve", "144", "93.4%", "93.5%"],
      ],
    },
    {
      kind: "p",
      text: "The agreement is within 0.2 points for all four components. The equation can be used as a test of any dataset recorded in sequence: before a sensor is considered, it states the accuracy that carries no evidence of diagnostic ability. For the accumulator the threshold is 99.5%. Enlarging the test set does not help. At $t = 0.5$ the predicted value is still 99.3%.",
    },
    { kind: "h", text: "Validation with separated runs" },
    {
      kind: "p",
      text: "A random split therefore cannot distinguish a sensor model that recognises the fault from one that recognises the time. We compared it with two alternatives. In block validation all consecutive cycles with identical settings are kept together. In the third scheme one of the three cooler settings is held out entirely, which separates the data in time and also changes the operating temperature. Each channel was described by its mean and standard deviation in twelve segments of the cycle (408 features). We used extremely randomised trees and linear discriminant analysis with shrinkage.",
    },
    {
      kind: "table",
      title: "Accuracy by validation scheme",
      note: "Ranges cover three random seeds.",
      head: ["Component, classifier", "Random", "Block", "Cooler held out"],
      rows: [
        ["Valve, linear", "100%", "100%", "91.7%"],
        ["Valve, trees", "100%", "98.4%", "88.7 to 89.9%"],
        ["Pump, linear", "99.9%", "99.9%", "91.0%"],
        ["Pump, trees", "99.9%", "99.8%", "85.0 to 88.2%"],
        ["Accumulator, linear", "97.5%", "93.7%", "52.9%"],
        ["Accumulator, trees", "99.9%", "87.1%", "40.7 to 46.3%"],
      ],
    },
    {
      kind: "p",
      text: "The valve and the pump are recognised under all schemes. For the accumulator, accuracy falls to between 41% and 53%, where always predicting the most frequent level would give 36.6%. Under random validation the same models appeared equally good. Goodarzi et al. observed this decrease on the same rig and attributed it to domain shift caused by the cooler setting [3]. With their best method, one pressure sensor and class-balanced data they retained 85%, so the values in Table 2 are not a limit of what is possible.",
    },
    { kind: "h", text: "The number of independent observations" },
    {
      kind: "p",
      text: "The interval that belongs to an accuracy of 46% depends on how many independent trials it summarises. For $N$ cycles in $m$ runs, with intraclass correlation $\\rho$ between the outcomes of cycles in the same run, the effective number is",
    },
    { kind: "eq", tex: "N_{\\mathrm{e}} = \\frac{N}{1+\\left(\\frac{N}{m}-1\\right)\\rho}" },
    {
      kind: "p",
      text: "which decreases to $m$ as $\\rho$ approaches one. The accumulator was set 12 times, so in the least favourable case 2,205 cycles represent 12 trials. The standard error of an accuracy near 0.5 is then $\\sqrt{0.25/12} = 0.14$ in place of 0.01. A difference between 41% and 53% has no significance at that resolution, and neither does a ranking of classifiers based on it.",
    },
    { kind: "h", text: "Separating wear from time" },
    {
      kind: "p",
      text: "Validation can expose the problem but cannot solve it, because its origin is the design of the experiment. Suppose that a sensor feature responds to the component settings through a design matrix $X$ and also drifts slowly with time, through warming oil or ageing seals, described by basis functions $D$:",
    },
    { kind: "eq", tex: "y = X\\beta + D\\gamma + \\varepsilon" },
    {
      kind: "p",
      text: "The variance of the least-squares estimate of the accumulator effect $\\beta_a$ is determined by the part of its columns that cannot be expressed by the other settings and the drift. With $M = I - B(B^{\\top}B)^{-1}B^{\\top}$, where $B$ contains all other columns,",
    },
    { kind: "eq", tex: "\\operatorname{Var}(\\hat\\beta_a) = \\sigma^2\\,(X_a^{\\top} M X_a)^{-1}" },
    {
      kind: "p",
      text: "The ratio of this variance with and without $D$ is the variance inflation caused by drift. It depends only on the order of the runs and can be computed before the experiment is performed. We modelled the drift as a polynomial within each cooler setting and compared the actual order with random permutations of the same 194 blocks.",
    },
    {
      kind: "plot",
      title: "Variance inflation of the accumulator effect when slow drift is allowed",
      note: "Total variance of the accumulator contrasts relative to a model without drift. Randomised values are means over five random orders within each cooler setting.",
      img: "/sites/flexilab/img/insights/hydraulics-design.webp",
      alt: "Variance inflation rises from 1.3 to 6.2 with the degree of drift for the order as run and stays near 1.2 for a randomised order",
    },
    {
      kind: "p",
      text: "In the order as run, allowing a drift of fourth degree inflates the variance of the accumulator effect by a factor of 5.4. For the valve and the pump the factors are 1.0 and 1.1. This reproduces the pattern in Table 2 from the experimental plan alone. With randomised order the accumulator factor would be 1.24, so the order as run requires more than four times as many cycles for the same precision.",
    },
    {
      kind: "p",
      text: "Drift of this kind is present in the data. During the first cooler setting the oil temperature TS1 rose from 47 °C in the first 50 cycles to 56 °C in the last 50, while its variation within a block of constant settings was below 0.1 °C. The accumulator started at its highest pre-charge pressure and was lowered in steps, so that the warm-up coincides almost entirely with one accumulator level. A classifier trained on this section can recognise that level by temperature.",
    },
    { kind: "h", text: "Planning a test campaign" },
    {
      kind: "p",
      text: "Complete randomisation is often impractical when a change takes hours. The established compromise is a split-plot design, in which the factor that is expensive to change is varied rarely and the others are randomised within each of its settings. Its cost is explicit. The expensive factor is then tested against the variation between its runs, and its precision is",
    },
    { kind: "eq", tex: "\\operatorname{Var}(\\bar y_{i\\cdot\\cdot}) = \\frac{\\sigma_w^2}{r} + \\frac{\\sigma_e^2}{r\\,n}" },
    {
      kind: "p",
      text: "where $r$ is the number of separate runs at a level, $n$ the number of cycles per run, $\\sigma_w^2$ the variance between runs and $\\sigma_e^2$ the variance between cycles. Increasing $n$ reduces only the second term. Here $n$ is 133 or more and $r$ is 3 in total, but only 1 for each cooler setting. Returning to every accumulator level a second time, with half the cycles each, would have required 12 further changes and no additional running time.",
    },
    {
      kind: "p",
      text: "For data that already exist, three steps are available without new measurements: evaluating equation (2) as the accuracy that proves nothing, computing the variance inflation from the recorded order of settings, and reporting the number of runs next to the number of cycles.",
    },
    { kind: "h", text: "Limits of the evidence" },
    {
      kind: "p",
      text: "Holding out a cooler setting separates runs in time and changes the operating point simultaneously, so the decrease in Table 2 combines the two effects. The variance calculation shows that the design cannot separate them. It does not show how much of the decrease is due to each. The polynomial form of the drift is an assumption, and a model with less flexible drift would give smaller factors. The bound of 12 trials applies if all cycles of a run succeed or fail together, and the true effective number lies above it. The classifiers were used with default settings.",
    },
    {
      kind: "p",
      text: "The data support the diagnosis of the valve and the pump. For the accumulator they do not support a conclusion in either direction, and additional modelling cannot change this.",
    },
  ],
  references: [
    {
      text: "Kapoor S, Narayanan A. Leakage and the reproducibility crisis in machine-learning-based science. Patterns 4(9):100804, 2023.",
      href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10499856/",
    },
    {
      text: "Condition monitoring of hydraulic systems dataset. UCI Machine Learning Repository, no. 447.",
      href: "https://archive.ics.uci.edu/dataset/447/condition+monitoring+of+hydraulic+systems",
    },
    {
      text: "Goodarzi P, Schütze A, Schneider T. Domain shifts in industrial condition monitoring: a comparative analysis of automated machine learning models. J. Sens. Sens. Syst. 14:119-132, 2025.",
      href: "https://jsss.copernicus.org/articles/14/119/2025/",
    },
  ],
  code: ["hydraulics.py", "hydraulics_design.py"],
};
