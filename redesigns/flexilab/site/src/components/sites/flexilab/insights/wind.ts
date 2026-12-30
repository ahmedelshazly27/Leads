import type { Post } from "./types";

export const wind: Post = {
  slug: "anomaly-detector-transfer-wind-farms",
  type: "Benchmark",
  date: "December 30, 2026",
  title: "Alarm levels set on fitted data: the origin of false alarms at three wind farms",
  excerpt:
    "One anomaly detector with one alarm criterion raised false alarms in 12 of 31 normal records at one wind farm and in none of 20 at two others. The false alarms can be explained without any change in the turbines. The alarm level was set on data the model had already been fitted to, and the size of that error can be derived and predicted.",
  img: "/sites/flexilab/img/insights/wind.webp",
  alt: "One dot for each of 95 records at three wind farms, split into fault and normal records, with alarms highlighted",
  caption: "Detector outcome for each of the 95 records. Coral marks records in which an alarm was raised.",
  body: [
    {
      kind: "p",
      text: "Condition monitoring systems for wind turbines commonly learn normal behaviour from a period without faults and raise an alarm when new data deviate from it. The alarm level is set as a quantile of the deviation observed during training. This procedure appears to guarantee a false alarm rate, because the level is exceeded by a known fraction of normal data. We examine what the guarantee is worth on CARE to Compare, a public dataset of 95 labelled records from 36 turbines at three wind farms [1, 2]. Farm A is onshore in Portugal, and farms B and C are offshore in Germany.",
    },
    {
      kind: "p",
      text: "Each record contains about one year of training data from one turbine, followed by a period that ends in a documented fault (44 records) or contains only normal operation (51 records). The published benchmark combines four aspects of performance in one score. We keep the farms separate and study a single, deliberately simple detector whose behaviour can be analysed completely.",
    },
    { kind: "h", text: "The detector and its nominal false alarm rate" },
    {
      kind: "p",
      text: "Let $z \\in \\mathbb{R}^p$ be the vector of hourly sensor means, standardised with the mean and standard deviation of the training year. Angles and counters are excluded, only hours with normal operating status are used, and values are clipped at ±10. A principal component model with loadings $W \\in \\mathbb{R}^{p\\times k}$, retaining 90% of the variance, reconstructs $z$ from $k$ coordinates. The score is the 24-hour mean of the logarithm of the residual energy,",
    },
    {
      kind: "eq",
      tex: "s(t) = \\frac{1}{24}\\sum_{j=0}^{23} \\ln\\!\\left(\\frac{1}{p}\\,\\bigl\\lVert (I - WW^{\\top})\\,z(t-j)\\bigr\\rVert^{2}\\right)",
    },
    {
      kind: "p",
      text: "The residual is the part of the measurement that the correlations learnt in training do not explain. An alarm is raised if $s(t)$ exceeds the level $u$ at any hour of the evaluation window, where $u$ is the 99.9th percentile of $s$ over the training year, so that $\\alpha = 0.001$.",
    },
    {
      kind: "p",
      text: "A small exceedance probability per hour does not imply a small probability per window. If hours were independent, a window of $w$ hours would contain at least one exceedance with probability",
    },
    { kind: "eq", tex: "P_{\\mathrm{FA}} = 1-(1-\\alpha)^{w}" },
    {
      kind: "p",
      text: "which for a typical window of 400 hours is 33%. Exceedances are in fact strongly clustered, because $s$ is a moving average and plant conditions persist. The correct value can be obtained without a model of the dependence, by sliding a window of length $w$ over the training scores and counting the fraction that contains an exceedance. For the 31 normal records of farm C this gives 2.2 expected false alarms in total, against 10.4 under independence. The criterion therefore appears conservative.",
    },
    { kind: "h", text: "Observed alarms" },
    {
      kind: "table",
      title: "Records in which an alarm was raised, with the level set on the training scores",
      note: "Wilson 95% intervals in brackets. AUC is the area under the ROC curve of the highest standardised score.",
      head: ["Farm", "Fault records", "Normal records", "AUC"],
      rows: [
        ["A", "2 of 11 (5 to 48%)", "0 of 11 (0 to 26%)", "0.46 (0.21 to 0.72)"],
        ["B", "1 of 6 (3 to 56%)", "0 of 9 (0 to 30%)", "0.83 (0.56 to 1.00)"],
        ["C", "16 of 27 (41 to 75%)", "12 of 31 (24 to 56%)", "0.69 (0.54 to 0.82)"],
      ],
    },
    {
      kind: "p",
      text: "At farm C the detector raised 12 false alarms where 2.2 were expected. Farms A and B had none in 20 normal records, a difference that is unlikely to be due to chance (Fisher's exact test, p = 0.0015). A natural explanation would be that farm C changed between the training year and the evaluation period, through replaced sensors, new control settings or different weather. This explanation can be tested, and it turns out not to be needed.",
    },
    { kind: "h", text: "Error on fitted and on new data" },
    {
      kind: "p",
      text: "The level $u$ was computed from the same hours that were used to estimate $W$. The model has adapted to those hours, including their random component, and reconstructs them better than any others. The size of this effect can be derived for a simple case. Suppose that $z$ consists of $k$ strong factors and independent noise of variance $\\sigma^2$ in each channel, and that $W$ is estimated from $n$ independent observations. Fitting a subspace of dimension $k$ consumes $k$ of the $n$ degrees of freedom in each residual direction, so that the expected residual energy of a training observation is",
    },
    { kind: "eq", tex: "\\mathbb{E}\\,\\lVert r_{\\mathrm{fit}}\\rVert^2 \\approx \\sigma^2 (p-k)\\left(1-\\frac{k}{n}\\right)" },
    {
      kind: "p",
      text: "For a new observation the subspace is slightly misaligned, by an amount whose variance is proportional to $k/n$, and the misalignment is added to the residual:",
    },
    { kind: "eq", tex: "\\mathbb{E}\\,\\lVert r_{\\mathrm{new}}\\rVert^2 \\approx \\sigma^2 (p-k)\\left(1+\\frac{k}{n}\\right)" },
    { kind: "p", text: "On the logarithmic scale of the score, the two differ by a constant," },
    { kind: "eq", tex: "\\Delta = \\ln\\frac{1+k/n}{1-k/n} \\;\\approx\\; \\frac{2k}{n}" },
    {
      kind: "p",
      text: "With 8,000 training hours and 19 components $\\Delta$ would be 0.005 and irrelevant. The hours are not independent, however. Wind and temperature persist for days and seasons for months, so that $n$ must be replaced by an effective number $n_{\\mathrm{e}}$ of independent observations, which can be far smaller.",
    },
    { kind: "h", text: "Measuring the difference" },
    {
      kind: "p",
      text: "We divided every training year into six contiguous blocks, fitted the model on five, and scored the sixth. Repeating this for each block yields a complete year of scores in which no hour was used to fit the model that evaluated it. Contiguous blocks are essential. Random folds would place neighbouring hours on both sides of the split and conceal the effect.",
    },
    {
      kind: "table",
      title: "Scores on held-out hours compared with fitted hours, medians over records",
      note: "$\\Delta$ is the difference in mean score. The last column is the share of held-out hours above the level that 0.1% of fitted hours exceed.",
      head: ["Farm", "Sensors $p$", "Components $k$", "$\\Delta$", "$n_{\\mathrm{e}} = 2k/\\Delta$", "Held-out hours above $u$"],
      rows: [
        ["A", "42", "5", "0.10", "100", "0.5%"],
        ["B", "56", "7", "0.24", "58", "1.1%"],
        ["C", "223", "18.5", "0.56", "67", "8.3%"],
      ],
    },
    {
      kind: "p",
      text: "At farm C the residual energy of unseen hours is $e^{0.56} = 1.75$ times that of fitted hours, and a level intended to be exceeded in 0.1% of normal hours is exceeded in 8.3%. The effective sample sizes implied by the derivation lie between 58 and 100 for all three farms. A year of hourly data therefore contains, for this purpose, roughly as much information as one or two independent observations per week. Because $n_{\\mathrm{e}}$ is similar everywhere, the difference between the farms follows from the number of components. Farm C is instrumented with more sensors, its model has more parameters, and its scores on fitted data are more optimistic.",
    },
    {
      kind: "p",
      text: "The held-out scores also allow the number of false alarms to be predicted. Applying the original level $u$ to windows of the held-out series gives 11.4 expected false alarms for the 31 normal records of farm C (95% range 7 to 16). The observed number is 12. The false alarms at farm C are thus accounted for by the calibration procedure alone, using only training data and without assuming any change in the turbines. For farms A and B the same calculation predicts 3.1 false alarms where none occurred, which has a probability of 2%, so the prediction is somewhat pessimistic there.",
    },
    { kind: "h", text: "Calibration on held-out data" },
    {
      kind: "p",
      text: "The remedy follows directly. If $u$ is the 99.9th percentile of the held-out scores, the predicted number of false alarms at farm C is 1.7, and 2 are observed.",
    },
    {
      kind: "plot",
      title: "False alarms in the 31 normal records of farm C for different alarm levels",
      note: "The level is set as a quantile of the scores of fitted hours or of held-out hours. The two curves use the same model and the same evaluation data.",
      img: "/sites/flexilab/img/insights/wind-calibration.webp",
      alt: "Two curves of false alarm rate against alarm level, the one set on fitted hours lying far above the one set on held-out hours",
    },
    {
      kind: "p",
      text: "Figure 1 shows that this is not equivalent to choosing a stricter level. With fitted scores the false alarm rate stays above 30% even at the highest level that a year of data can define, because the maximum of the fitted scores is itself too low.",
    },
    {
      kind: "table",
      title: "Alarms with the level set on held-out hours",
      note: "Wilson 95% intervals in brackets.",
      head: ["Farm", "Fault records", "Normal records"],
      rows: [
        ["A", "2 of 11 (5 to 48%)", "0 of 11 (0 to 26%)"],
        ["B", "0 of 6 (0 to 39%)", "0 of 9 (0 to 30%)"],
        ["C", "5 of 27 (8 to 37%)", "2 of 31 (2 to 21%)"],
        ["All", "7 of 44 (8 to 29%)", "2 of 51 (1 to 13%)"],
      ],
    },
    {
      kind: "p",
      text: "Correct calibration also removes detections: at farm C, 11 of the 16 faults that had been found are lost. The ability of the score to rank fault records above normal records is unchanged, with an AUC of 0.69 before and after. Calibration moves the operating point along the ROC curve and does not alter the curve. The apparent detection rate of 59% at farm C was obtained at a false alarm rate of 39%, and at a controlled false alarm rate this detector finds about one fault in six. That is a weak detector, correctly described. The first evaluation described it incorrectly, and a comparison of detectors made at uncontrolled operating points would inherit the same error.",
    },
    { kind: "h", text: "A second source of optimism: the length of the record" },
    {
      kind: "p",
      text: "The labels of the dataset can be inferred without any sensor. The event windows listed for normal operation mostly last between 9 and 14.5 days, and those of faults are mostly shorter or longer. Calling every window outside this range a fault is correct for 83 of the 95 records. A decision tree of depth three that is given only the farm and the window length reaches the same number when each record is predicted from the other 94. With randomly permuted labels the average is 47, and the best of 300 permutations reaches 77. The authors padded the records so that their length in the data files does not reveal the class [1], but the accompanying event table still contains it. Any method that uses the window boundaries as an input, or that is tuned on the event table, can profit from this without detecting anything.",
    },
    {
      kind: "p",
      text: "Window length also enters the false alarm rate through $w$. Two detectors, or two farms, can only be compared at equal observation time. A rate per turbine and year is preferable to a rate per record for this reason.",
    },
    { kind: "h", text: "Consequences for monitoring systems" },
    {
      kind: "p",
      text: "The result does not depend on principal components. Any model that is fitted to normal data, including an autoencoder, will reconstruct its own training data too well, and the deficit increases with the number of effective parameters and decreases with the number of independent observations. In plant data the latter is governed by the duration of the record and by the variety of conditions it covers, and hardly at all by the sampling rate. Recording at ten-second instead of ten-minute intervals multiplies the rows without adding information about seasons.",
    },
    {
      kind: "p",
      text: "A practical check requires no faults and no additional data. The training period is divided into contiguous blocks, the scores of each block are computed from a model fitted on the others, and the exceedance rate is compared with its nominal value. A ratio far above one, here 83 at farm C, shows before commissioning that the alarm level will not hold. Adding sensors to a model without extending the training period makes the ratio worse.",
    },
    { kind: "h", text: "Limits of the evidence" },
    {
      kind: "p",
      text: "The derivation assumes homogeneous, independent noise and strong factors, which plant data satisfy only roughly. The values of $n_{\\mathrm{e}}$ should be read as orders of magnitude. Held-out blocks of two months also exclude part of a season, so that $\\Delta$ contains a contribution from seasonal conditions absent from the fit, which is relevant in operation but is not parameter noise. Farms A and B have only 17 fault records between them. The status signal of farm A was partly constructed by the dataset authors, who marked the 14 days before each fault as downtime [1], and two hydraulic faults could not be scored for that reason. They are counted as missed. The analysis was made after the false alarms had been observed, and the choice of six blocks was not varied.",
    },
    {
      kind: "p",
      text: "The analysis replaces a plausible explanation, that the turbines had changed, with a verifiable one. The number of false alarms at farm C could have been computed from the training year before the evaluation period began.",
    },
  ],
  references: [
    {
      text: "Gück C, Roelofs CMA, Faulstich S. CARE to Compare: a real-world benchmark dataset for early fault detection in wind turbine data. Data 9(12):138, 2024. arXiv:2404.10320.",
      href: "https://arxiv.org/abs/2404.10320",
    },
    {
      text: "Gück C, Roelofs CMA, Faulstich S. CARE to Compare dataset. Zenodo, 2024. CC BY-SA 4.0.",
      href: "https://zenodo.org/records/14006163",
    },
  ],
  code: ["wind.py", "wind_calibration.py"],
};
