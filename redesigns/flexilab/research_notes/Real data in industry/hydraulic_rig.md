# Hydraulic rig (UCI 447): how earlier results were validated

Checked 2026-12-30. [opened] = full text read. [abstract] = abstract or record only. [snippet] = search result only, not citable yet.

## 1. Original ZeMA papers: numbers NOT verified

- **Helwig, Pignanelli, Schütze 2015 (I2MTC)**, DOI 10.1109/I2MTC.2015.7151267. Full text not opened. [snippet] LDA classifies fault condition and severity; for random load cycles the rate was improved through "distribution analysis" of feature trends. No per-target rate or validation scheme seen.
- **Schneider, Helwig, Schütze 2017 (tm 84(3), 198–206)**, https://doi.org/10.1515/teme-2016-0072. [abstract, via Crossref] Methods "verified by testing the set of methods on four different use cases". The abstract names condition monitoring but gives no error rate, no validation scheme, and does not say this rig is one of the four.
- Helwig's 2018 thesis and Schneider's thesis (Saarland repository) probably hold the numbers. Both sit behind a bot check and were not opened.
- Second-hand: https://pmc.ncbi.nlm.nih.gov/articles/PMC7308971/ [opened] says the 2015 authors "reported also lower classification performance for Internal Pump Leakage and Hydraulic Accumulator". No figures.
- Schütze lecture slides, 2017 [opened]: https://www.lmt.uni-saarland.de/sitemedia/pdfs/PING/PING_Condition_Monitoring_2017-01-05.pdf. They present K-fold and leave-one-out cross-validation as ways to avoid overfitting. This is general teaching, not proof of what the 2015 paper did.

**Do not write** that the 2015 or 2017 paper used random k-fold until someone reads it.

## 2. Has the optimism already been shown? Yes, by the ZeMA/Saarland group

**Goodarzi, Schütze, Schneider 2025**, "Domain shifts in industrial condition monitoring", J. Sens. Sens. Syst. 14, 119–132. https://jsss.copernicus.org/articles/14/119/2025/ [opened]. This is the key prior work.

- Same rig, leave-one-cooler-state-out: "For LOGO validation, the cooler performance at 3 %, 20 %, and 100 % is regarded as the crucial control variable."
- Scope: valve and accumulator only, one sensor (PS1), balanced version, 1449 cycles, 3 domains. Pump leakage and cooler were not targets.
- K-fold, across all seven datasets: "For the majority of use cases (five out of seven), all models demonstrate near-perfect accuracy under K-fold validation".
- LOGO on this rig: "the tested models achieved high accuracies under LOGO validation of 85 % and 97 %, respectively" (accumulator, valve). "However, there was a significant difference of approximately 60 % between the best and worst accuracies for the datasets."
- Fig. 4, **our reading of the bars, not printed numbers**:

| Target | K-fold, all models | LOGO, four neural nets | LOGO, best classical |
|---|---|---|---|
| Accumulator | about 98–99% | about 57–68% | about 86% |
| Valve | about 99–100% | about 87–97% | about 99% (text says 97%) |

- Conclusion: "the LOGO validation scenario typically results in significantly lower accuracies, providing more realistic and robust evaluation metrics."
- Caveat they state: "None of the condition monitoring datasets were specifically designed to address the domain shift problem."

**2023 preprint of that work**, https://arxiv.org/pdf/2308.14632 [opened]

- "employing Random K-fold validation has proven to conceal the issue of domain shift".
- Folds were stratified, and their number "matched the number of distinct groups in the LOGO validation scenario".

**Goodarzi, Schütze, Schneider 2022**, tm 89(4), 224–239, https://doi.org/10.1515/teme-2021-0129 [abstract, via Crossref]; full text blocked.

- "the results for simple randomly selected validation sets do not correctly represent the model performance in real-world applications."
- It uses "two publicly available industrial datasets". The reference list includes this rig's Zenodo record and the CWRU bearing data, so those are probably the two (inference). Rig numbers not seen.

**What still looks open.** These papers explain the gap as *domain shift*. In what we opened, none attributes it to fault levels being set in long consecutive runs, so that neighbouring near-identical cycles land in both train and test. We also found no grouped result for pump leakage. This was a short search: write "we did not find", not "nobody has".

A cooler-state hold-out changes the operating condition and separates the runs at once, so it cannot tell the two causes apart. A block-wise split within one cooler state would.

## 3. Papers reporting 99%+ with a random split

1. **CNN sensor-sensitivity study, Sensors 2020** (not recent), https://pmc.ncbi.nlm.nih.gov/articles/PMC7308971/ [opened]. Accuracy: valve 1.0, cooler 0.996, accumulator 0.982, pump 0.969. Split: "split randomly into 70% training and 15% validation data for model construction and 15% for the model evaluation". So 99%+ holds for two of four targets.
2. **Goodarzi et al. 2025**, above [opened]. Stratified K-fold, about 99% on valve and accumulator (read from chart).
3. **MVHFC-Net**, Int. J. System Assurance Eng. Manag., https://irr.singaporetech.edu.sg/articles/journal_contribution/MVHFC-Net_AI-Driven_Multi_Variate_Hydraulic_Fault_Detection_and_Classification_Network_in_Hydraulic_Systems/28830806 [snippet]. Claims 100% accuracy on all targets. Page blocked (403); **split unknown**, so do not cite as a random-split example.

No recent independent 99%+ paper with a confirmed random split was found.

## 4. General reference on dependent samples

**Kapoor & Narayanan 2023**, Patterns 4(9), 100804. https://pmc.ncbi.nlm.nih.gov/articles/PMC10499856/ [opened]

- "we find 17 fields where leakage has been found, collectively affecting 294 papers and, in some cases, leading to wildly overoptimistic conclusions". Source: 22 review papers.
- Category L3.2: "Nonindependence between training and test samples constitutes leakage, unless the scientific claim is about a distribution that has the same dependence structure."
- Remedy: "Methods such as 'block cross-validation' can partition the dataset strategically so that the performance evaluation does not suffer from data leakage and overoptimism."
- Use 294. The 2022 arXiv abstract said 329 [snippet].
