import type { Post } from "./types";

export const compressor: Post = {
  slug: "constant-channel-scaling-anomaly-detection",
  type: "Benchmark",
  date: "December 30, 2026",
  title: "Sensitivity of autoencoder anomaly ranking to the scaling of constant channels",
  excerpt:
    "The 60 highest scores of one neural network contain either 59 leak hours or none, depending on one constant used to scale three signals that never changed during training. We derive the value at which the result switches and confirm it by experiment.",
  img: "/sites/flexilab/img/insights/compressor.webp",
  alt: "Hourly mean discharge pressure signal of a metro compressor from February to September 2020 with leak periods highlighted",
  caption:
    "Hourly mean of the discharge pressure signal (DV_pressure), February to September 2020. Coral marks the leak periods used as positives, of which the failure of 15 July is barely visible in this signal.",
  body: [
    {
      kind: "p",
      text: "Anomaly detectors for machines are trained on normal operation, and in normal operation many signals do not move. Pressure switches, level switches and alarm contacts are included in the data because they change when something is wrong, which means that they are constant exactly in the period used for training. Before a neural network can use them they must be scaled by their standard deviation, which is zero. Every implementation resolves the division in some way, and publications rarely say how. We show that this choice can determine the outcome of an evaluation completely, and that the point at which it does so can be calculated in advance.",
    },
    { kind: "h", text: "Data and task" },
    {
      kind: "p",
      text: "MetroPT-3 contains 15 signals from the air compressor of a metro train in Porto, recorded about every ten seconds from February to August 2020 [1]. The operator reported four air leaks. During a leak the compressor runs under load without interruption, whereas the median period under load is 2.0 minutes. Mimouni showed that further episodes with this signature are missing from the reports [2]. We confirmed this independently and found six unreported periods of 4 to 21 hours. A seventh, of 62 hours from 22 June, is a recording fault in which all analogue signals are frozen, and was excluded.",
    },
    {
      kind: "p",
      text: "The signals were aggregated to hourly means and standard deviations, which gives $p = 30$ features. An autoencoder with hidden layers of 16, 4 and 16 units was trained on the 590 hours of February and applied to the following 3,622 hours, of which 170 lie in the ten leak periods. The anomaly score is the mean squared reconstruction error over the standardised features $z_j = (x_j-\\mu_j)/\\sigma_j$. Performance is measured by the number of leak hours among the 60 highest scores. Random ranking would give 2.8.",
    },
    {
      kind: "p",
      text: "Three signals were constant throughout February: the low-pressure switch, the oil level switch and the flow meter pulse. They contribute six features with $\\sigma_j = 0$, for which a substitute scale $g$ must be chosen.",
    },
    { kind: "h", text: "Four common treatments" },
    {
      kind: "table",
      title: "Leak hours among the 60 highest-ranked hours",
      note: "Identical network and data. Five random seeds.",
      head: ["Scale used", "No clipping", "Clipped at ±20"],
      rows: [
        ["$\\sigma + 0.001$", "0, 0, 0, 0, 0", "0, 0, 1, 0, 0"],
        ["$\\sigma$, or 1 if $\\sigma = 0$", "59, 59, 59, 59, 59", "59, 60, 42, 56, 60"],
        ["$\\max(\\sigma,\\,0.01)$", "59, 59, 59, 59, 59", "0, 0, 0, 0, 0"],
        ["Features with $\\sigma < 0.01$ removed", "57, 57, 57, 57, 58", "18, 58, 1, 57, 44"],
      ],
    },
    {
      kind: "p",
      text: "The first row adds a small constant to avoid division by zero. The second is the default of the scikit-learn library. The results range from total failure to near perfection, and clipping of extreme values, itself a common precaution, reverses the third row. None of the random seeds would have revealed the problem, because the unclipped results hardly vary between them.",
    },
    { kind: "h", text: "Why the ranking fails" },
    {
      kind: "p",
      text: "In training, the standardised value of a constant channel is exactly zero. The weights that lead from it into the network receive no signal from the data, and the network learns to output zero for it. If such a channel later changes by $\\delta$, its standardised value is $\\delta/g$ and the network does not follow, so the residual is approximately $\\delta/g$. The score separates into a part from channels that varied in training and a part from those that did not,",
    },
    {
      kind: "eq",
      tex: "S(t) \\;\\approx\\; \\frac{1}{p}\\Bigl[\\;\\sum_{j\\in \\mathrm{live}} \\bigl(z_j-\\hat z_j\\bigr)^2 \\;+\\; \\frac{1}{g^2}\\sum_{j\\in \\mathrm{const}} \\delta_j(t)^2\\Bigr]",
    },
    {
      kind: "p",
      text: "The second term grows without limit as $g$ decreases. An hour in which a switch changes state for harmless reasons then outranks a leak once its term exceeds the residual energy $E_L$ that the leak produces in the live channels. Setting the two equal gives a critical scale",
    },
    { kind: "eq", tex: "g^{*} = \\frac{|\\delta|}{\\sqrt{E_L}}" },
    {
      kind: "p",
      text: "Below $g^*$ the ranking is determined by the switches, and above it by the leaks. The energy $E_L$ can itself be traced to one signal. During a leak the discharge pressure signal DV_pressure rises to about 2 bar, while its standard deviation in February was 0.0060 bar. Its standardised value is therefore about 330 and dominates the sum. Inserting this gives a form that needs no trained network,",
    },
    { kind: "eq", tex: "g^{*} \\;\\approx\\; \\sigma_{\\mathrm{live}}\\;\\frac{|\\delta_{\\mathrm{const}}|}{|\\delta_{\\mathrm{live}}|}" },
    {
      kind: "p",
      text: "The critical scale is the training noise of the informative signal multiplied by the ratio of the two changes. With $\\delta_{\\mathrm{const}} = 1$ for a switch that is in its other state for a full hour, it is of the order of $0.0060/2 = 0.003$.",
    },
    { kind: "h", text: "Testing the prediction" },
    {
      kind: "p",
      text: "A constant channel changed state in 819 of the 3,622 test hours, of which only 6 were leak hours. More than 60 harmless hours have $\\delta = 1$, enough to fill the entire top of the ranking. The 60th largest live-channel energy among leak hours is $E_L = 9.3\\times 10^4$, and the predicted critical scale is",
    },
    { kind: "eq", tex: "g^{*} = \\frac{1}{\\sqrt{9.3\\times 10^{4}}} = 0.0033" },
    { kind: "p", text: "We then trained the network for 21 values of $g$ between 0.001 and 3." },
    {
      kind: "plot",
      title: "Precision as a function of the scale given to constant channels",
      note: "Means over two or three random seeds, without clipping. The dashed line was computed from equation (2) and not fitted to the points.",
      img: "/sites/flexilab/img/insights/compressor-scale.webp",
      alt: "Precision rises from zero to 98 percent between scales of 0.0025 and 0.007, with the predicted critical value of 0.0033 inside the transition",
    },
    {
      kind: "p",
      text: "The precision is zero up to $g = 0.0025$, reaches 53% at 0.0035 and is constant at 98% from 0.007 to 3. The predicted value lies within the transition. The transition is not a single step because leak hours differ in energy and because further constant channels change together in some hours, so that leaks displace the harmless hours gradually. The constant of 0.001 used in the first row of Table 1 lies below $g^*$ by a factor of three, and the floor of 0.01 lies above it by the same factor. Neither position would have been apparent without the calculation.",
    },
    {
      kind: "p",
      text: "Clipping changes the balance in a way that the same model explains. If standardised values are limited to $\\pm C$, one feature can contribute at most $C^2$. The leak loses its large advantage, as $E_L$ falls from 93,000 to 2,470 at $C = 20$, about six saturated features. Constant channels with $g < 1/C = 0.05$ saturate as well and contribute the same amount per feature. The ranking then depends on how many features saturate and no longer on how far they deviate. This is why the floor of 0.01 fails with clipping and works without.",
    },
    { kind: "h", text: "A principled scale for a channel that has not moved" },
    {
      kind: "p",
      text: "The absence of variation in $n$ observations is informative, although it does not define a standard deviation. Let $q$ be the probability that a binary channel is found in its other state. With a Beta prior with parameters $\\tfrac12, \\tfrac12$ and $n$ observations without a change, the predictive probability of a change in the next observation is",
    },
    { kind: "eq", tex: "P(\\text{change}) = \\frac{\\tfrac12}{n+1}" },
    {
      kind: "p",
      text: "A Gaussian channel at a standardised distance $z$ has a negative log-likelihood of $z^2/2$ relative to its centre. Requiring that a change in the constant channel be as surprising as a deviation of $z$ in a Gaussian channel gives",
    },
    { kind: "eq", tex: "\\frac{z^2}{2} = \\ln\\bigl(2(n+1)\\bigr) \\;\\Rightarrow\\; g = \\frac{1}{\\sqrt{2\\ln\\bigl(2(n+1)\\bigr)}}" },
    {
      kind: "p",
      text: "For $n = 590$ the result is $z = 3.8$ and $g = 0.27$. The value depends weakly on $n$: ten observations would give 0.40. This is relevant because consecutive hours are not independent and the effective number is uncertain. The derived scale treats a first change of state as noteworthy, comparable to a deviation of almost four standard deviations, and not as evidence of overwhelming strength. On these data it gives 59 of 60 in all seeds without clipping, and 59, 60 and 36 with clipping, similar to the library default of 1.",
    },
    {
      kind: "p",
      text: "The derivation also shows what the constant 0.001 asserts. It corresponds to $z = 1000$, that is to a probability of change of $e^{-500000}$, inferred from 590 hours of observation.",
    },
    { kind: "h", text: "What the network contributes" },
    {
      kind: "p",
      text: "A comparison with a trivial method puts the results into perspective. Ranking the hours by the mean of DV_pressure alone, without any model, also places 59 leak hours among the first 60. The average precision, which evaluates the entire ranking, is 0.94 for the single signal and 0.88 for the best network configuration, with 0.05 expected at random. The network adds nothing for this fault. It dilutes one informative channel with 29 others. Sarfraz et al. found the same relation between simple baselines and deep models on several public benchmarks [3].",
    },
    {
      kind: "p",
      text: "The metric deserves equal suspicion. The 60 highest scores of the unclipped network fall into only 3 of the 10 leak periods. A long leak supplies many hours, and three long leaks are sufficient to fill the list. With clipping the hits are spread over 4 to 7 periods, although their number is lower or equal. A precision of 98% is therefore compatible with missing most events. Where the purpose is to find leaks and not hours, performance should be counted per event, at a stated number of false alarms per unit of time.",
    },
    { kind: "h", text: "Recommendations and limits" },
    {
      kind: "p",
      text: "Three items would make published results on such data interpretable: which channels were constant in training and how they were scaled, the value of $g^*$ or an equivalent sensitivity analysis over $g$, and the result of the best single channel. The first costs one sentence. The second can be computed from the training statistics and one estimate of the expected fault signature.",
    },
    {
      kind: "p",
      text: "The analysis covers one machine, one type of fault and one small network. The approximation that the network outputs zero for constant channels holds for the regularised network used here and could fail for architectures with strong coupling between inputs. The six unreported periods were identified as leaks from their signature, without confirmation by the operator. Published results for this dataset differ widely, and we do not claim that scaling explains those differences. We have shown only that it is sufficient to produce differences of any size between zero and perfection.",
    },
  ],
  references: [
    {
      text: "MetroPT-3 dataset. UCI Machine Learning Repository, no. 791. CC BY 4.0.",
      href: "https://archive.ics.uci.edu/dataset/791/metropt+3+dataset",
    },
    {
      text: "Mimouni A. Metro anomaly benchmark. GitHub repository, accessed December 2026.",
      href: "https://github.com/mimouniahmed/metro-anomaly-benchmark",
    },
    {
      text: "Sarfraz MS, Chen MY, Layer L, Peng K, Koulakis M. Position: Quo vadis, unsupervised time series anomaly detection? ICML, 2024. arXiv:2405.02678.",
      href: "https://arxiv.org/abs/2405.02678",
    },
  ],
  code: ["compressor.py", "compressor_scale.py"],
};
