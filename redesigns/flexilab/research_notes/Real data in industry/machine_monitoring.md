# Prior work: re-analysing public machine-monitoring datasets

Checked 30 Dec 2026. **[opened]** = full page/PDF read by text search and the quoted passages; **[abstract]** = abstract only; **[snippet]** = search result or another paper's account, not a source we opened. About 37 fetches, over the 25 asked for.

## Novelty verdict

- **Do not claim** to be first to find unreported leaks in MetroPT-3, to show that a simple load rule catches all four failures, or that simple detectors match deep ones. A public GitHub benchmark already does all three.
- **Do not claim** to be first with chronological, event-level, false-alarm-per-time evaluation on MetroPT-3 (Tahmasebi 2026; Mimouni; probably the unopened ResearchGate paper).
- **Do not claim** to be first to show that the bearing degradation-onset rule changes model rankings on XJTU-SY (Machines 15(1):13).
- **Possibly open**, not proven: a peer-reviewed audit of MetroPT-3 labels; re-scoring published detectors with the unreported episodes treated separately; one common protocol across compressor, turbine and bearing data.

## 1. MetroPT

### Labels in MetroPT-3
Source: https://archive.ics.uci.edu/dataset/791/metropt+3+dataset [opened]. "The dataset is unlabeled, but the failure reports provided by the company are available in the following table."

| UCI no. | Start | End | Type | Report column |
|---|---|---|---|---|
| #1 | 18 Apr 2020 00:00 | 18 Apr 23:59 | Air leak, high stress | blank |
| **#1 (again)** | 29 May 23:30 | 30 May 06:00 | Air leak, high stress | "Maintenance on **30Apr** at 12:00" |
| #3 | 5 Jun 10:00 | 7 Jun 14:30 | Air leak, high stress | "Maintenance on 8Jun at 16:00" |
| #4 | 15 Jul 14:30 | 15 Jul 19:00 | Air leak, high stress | "Maintenance on 16Jul at 00:00" |

- The table has errors: "#1" twice, no #2, and a maintenance date a month before its failure. 30 May may be meant; that is our guess.
- The page contradicts itself on rate: "logged at 1Hz" and "1516948data points collected at 0.1Hz". Use the timestamps (about 10 s).
- Recommended split: first month for training, "the rest is for testing".

### Other MetroPT versions (different periods, so no help with 2020)
- **MetroPT, Jan-Jun 2022**: "three catastrophic failures", two air leaks and one oil leak; "The ground truth was provided by the company using maintenance reports." The company wants detection "at least two hours before the train becomes non-operational". https://www.nature.com/articles/s41597-022-01877-3 [opened]
  - Dates: 28 Feb 21:53-1 Mar 02:00; 23 Mar 14:54-15:24; 30 May 12:00-2 Jun 06:18. https://arxiv.org/pdf/2508.05388, Table 3 [opened]
- **MetroPT2, 28 Apr-28 Jul 2022**: two failures (air leak 4 Jun; oil leak 11-14 Jul). https://arxiv.org/pdf/2502.07394 [opened]
- So neither lists more failures than MetroPT-3's four.

### Unlabelled anomalies and simple rules: already reported
**Mimouni, metro-anomaly-benchmark** (GitHub, not peer reviewed; publication date not checked).
README, docs/report.md, notebook 01 [opened]: https://github.com/mimouniahmed/metro-anomaly-benchmark

- "**The failure reports are incomplete.** Eight more episodes with exactly the same signature, four of them in the training period, are not in the reports."
- Rule: loaded >90% of the last 30 min, for at least 1 h. "It detects all four failures by construction."
- Episodes outside the reports (rounded):

| Start | Duration |
|---|---|
| 12 Mar 00:43 | 11 h 10 |
| 27 Mar 07:39 | 4 h 02 |
| 28 Mar 07:49 | 1 h 00 |
| 28 Mar 23:05 | 20 h 44 |
| 12 Apr 12:17 | 11 h 22 |
| 13 May 14:11 | 10 h 46 |
| 19 May 22:47 | 21 h 01 |
| 8 Jun 11:48 | 1 h 19 (before the 8 Jun maintenance; "most likely the same leak continuing") |

- **22-25 June is not a leak there**: all seven analogue channels are frozen 22 Jun 15:06-25 Jun 05:08 ("a stalled logger"). Eight frozen stretches, about 7 days; one overlaps the first 18 min of failure 1.
- 34 configurations; train 1 Feb-10 Apr, test 11 Apr-1 Sep; hit window [start - 12 h, end]. Load rule 4/4 at 1.25 false alarms/week. Oil-temperature z-score 4/4 at 0.28/week. CUSUM on motor current 4/4 at 0.64/week, with 12.9 h warning on failure 4 only.
- Dense and LSTM autoencoders: 1-2/4 until the unreported leaks are removed from training, then 4/4.
- Caution: 4/4 "is compatible with a true detection rate as low as 40%".

**Related statements**
- Gama et al. 2024 (MetroPT 2022 data): the model "also reported a significant set of unexpected abnormal APU behaviours that didn't lead to the removal of the train"; staff said the equipment "often had unexpected and 'non-normal' behaviour". https://arxiv.org/pdf/2404.14455 [opened]
- Jakobs et al. (MetroPT2): one Flowmeter threshold separates both failures; the set is "not very challenging". On MetroPT-3, without that sensor, their autoencoder gave "many false-positive failure predictions". https://arxiv.org/pdf/2502.07394 [opened]
- **No operator explanation found** of 28-29 March, 12 April, 13 May, 19-20 May or 22-25 June 2020. Calling them leaks is inference from the signal.

### Published MetroPT-3 results

| Work | Split | Result |
|---|---|---|
| Tahmasebi 2026, conference abstract, https://sciforum.net/paper/36985 [abstract] | Train Feb; calibrate 1 Mar-16 Apr; test 17 Apr-1 Sep | Isolation forest 4/4, point F1 0.708, 1.31 false alarms/30 days; only one warned within the prior 24 h, by 8 min. Looser setting: 75% early recall, 4.81/30 days. Autoencoder 0/4 |
| OCSSA-VMD-CNN-GRU, Sci. Reports 2026, https://www.nature.com/articles/s41598-026-68277-0 [opened] | Train Feb-Mar; tune Apr-May; test Jun-Aug | 4/4, mean lead 21.25 h (23.28, 23.66, 21.03, 17.03); point false-alarm rate 0.0531 and 0.0467. Two of the four failures are in the tuning period; "healthy" training covers the March episodes above |
| LSTM + autoencoder, IJACSA 16(8) 2025, https://thesai.org/Downloads/Volume16No8/Paper_54-Predictive_Modeling_for_Metro_Performance.pdf [opened] | 80/20 | P 0.980, R 0.434, F1 0.602, accuracy 0.430; compares with an SAE at P 80%, R 40%, F1 53.3% |
| Mimouni (above) [opened] | Chronological | See above |
| Student repo, https://github.com/harveyphm/MetroPT-3-Anomaly-Detection [opened] | Not established | F1 1.00 for random forest, XGBoost, neural net |
| "Can Anomaly Scores Provide Credible Early Warning...", https://www.researchgate.net/publication/417585359 [snippet; 403] | Single chronological split | High ranking scores "did not establish event-specific, low-burden early warning" |

- **Davari et al. 2021 (DSAA)**: not opened. A TU Wien thesis reports sparse-autoencoder F1 of 62% (digital) and 45% (analogue), and 77.9% / 97.4% (SAE / LSTM-AE) in a 2024 follow-up. https://repositum.tuwien.at/bitstream/20.500.12708/226544/1/ (Helm 2025 PDF) [opened; secondary]. Another paper lists the same work at 33.60, so check the original before quoting any number.
- 98.90 F-measure in arXiv 2508.05388 is on **2022** data, using only the day before to the day after each failure, with the 2 h before failure labelled positive. Not comparable.
- Lead times are not comparable across papers: windows and alarm rules differ.

## 2. CARE to Compare (wind)

Source: Gück, Roelofs, Faulstich, https://arxiv.org/pdf/2404.10320 [opened]. Published as Data 2024, 9(12), 138 (not opened).

- 95 datasets, 89 turbine-years, 36 turbines, 3 farms; 44 anomaly, 51 normal; 10-min data; a year of training and 4-98 days of prediction each.

Anomaly/normal by farm: A 11/11 (Portugal, onshore, EDP data), B 6/9, C 27/31 (both German offshore).

**Score**, on points with normal status (0 or 2) for the pointwise parts:
- Coverage: mean pointwise F(0.5) on anomaly datasets.
- Accuracy: mean tn/(fp+tn) on normal datasets.
- Reliability: event F(0.5). An alarm means the "criticality" counter reaches 72, i.e. 12 h of consecutive detections, or more if interrupted.
- Earliness: weighted share of detected points; weight 1 in the first half of the event, falling linearly to 0.
- CARE = (Coverage + Earliness + Reliability + 2 x Accuracy) / 5. It is 0 if nothing is detected, and equals Accuracy if Accuracy < 0.5.

**Baselines**: autoencoder 0.66; random 0.5; all-anomaly and all-normal 0; isolation forest below random (0.14 per [snippet]).

**Limits stated by the authors**
- Farm A starts are inferred: "The 'true' anomaly event starts for wind farm A can differ from the set ones." Status there is synthetic: 14 days before each fault marked 4, 3 days after marked 3.
- Farms B and C: missing values replaced by 0; status "may be inconsistent".

**Our observations**
- In the arXiv text, status 1 means normal, but Algorithm 1 counts when status = 0. Check the journal version or author code before implementing.
- Accuracy has 40% of the weight, so a quiet detector scores above 0.5 while missing most faults. Example: a z-score baseline gets 0.556 on Farm A with 2/11 faults found and 0/11 false alarms. https://github.com/FinanceMitPython/wind-predictive-maintenance [opened, not peer reviewed]

**Later work**
- That repo: the PCA/autoencoder ranking flips with the threshold.
- Imoniose repo: corrected protocol gives 0.578 / 0.521 / 0.632 (A/B/C), below its first results, which had used event labels to choose training data. https://github.com/PeterImoniose/care-wind-turbine-predictive-maintenance [opened]

## 3. Evaluation critique

**Kim et al., AAAI 2022**, https://arxiv.org/pdf/2109.05257 [opened]
- With point adjustment, "even a random anomaly score can easily turn into a state-of-the-art TAD method".
- Random score, adjusted vs plain F1: SWaT 0.969 / 0.216; WADI 0.965 / 0.109; SMD 0.804 / 0.080. Best listed method on SWaT (GDN): 0.935 / 0.81.
- An untrained model is comparable to existing methods even without adjustment. They propose PA%K.

**Wu & Keogh**, https://arxiv.org/pdf/2009.13807 [opened]
- Four flaws: "triviality, unrealistic anomaly density, mislabeled ground truth and run-to-failure bias".
- Yahoo: "316 out of 367 (86.1%) can be easily solved with a one-liner."
- Parameters were brute-forced per series.

**Sarfraz et al., ICML 2024**, https://arxiv.org/pdf/2405.02678 [opened]
- Simple baselines "perform on par or better than the SOTA methods"; deep models can be distilled to linear ones that "still perform on par".
- SWaT plain F1: PCA error 0.833, GDN 0.810, TranAD 0.799, Anomaly Transformer 0.765. Random: 0.963 adjusted, 0.218 plain.

None of the three uses our datasets.

## 4. XJTU-SY bearings

- 15 bearings, "complete run-to-failure data ... accelerated degradation experiments". Cite Wang, Lei, Li, Li, IEEE Trans. Reliability 69(1):401-412, 2020, DOI 10.1109/TR.2018.2882682. https://github.com/WangBiaoXJTU/xjtu-sy-bearing-datasets [opened]
- **Failure criterion not found in a primary source.** The IEEE paper was not opened. We could not confirm the "amplitude exceeds N times normal" stopping rule, so do not state it. RULSurv (https://arxiv.org/pdf/2405.01614 [opened]) says only that end of life is when the bearing "becomes completely useless and the recording stops", and that this **over**estimates when it actually breaks.

**First prediction time (estimated / life)**, 3-sigma rule, two consecutive points; https://arxiv.org/pdf/2309.06157, Table 3 [opened]

| Bearing | x_1 | x_2 | x_3 | x_4 | x_5 |
|---|---|---|---|---|---|
| 1_x | 1h16 / 2h03 | 44m / 2h03* | 1h00 / 2h38 | 1h20 / 2h38* | 39m / 52m |
| 2_x | 7h35 / 8h11 | 48m / 2h41 | 5h27 / 8h53 | 32m / 42m | 2h21 / 5h39 |
| 3_x | 39h04 / 42h18 | 20h30 / 41h36 | 5h40 / 6h11 | 23h38 / 25h15 | 9m / 1h54 |

- The table's "Real FPT" column is **blank for all 15** XJTU-SY bearings: there is no ground-truth onset.
- *Lifetimes 1_2 and 1_4 repeat their neighbours'. Verify against file counts before using this table.

**Critique already published**: Zhao & Leong, Machines 15(1):13, https://www.mdpi.com/2075-1702/15/1/13 [opened]
- On 15 XJTU-SY and 6 FEMTO records with predictions fixed, changing which files are scored moved one model from third to first; changing the target from RMS to kurtosis onset moved it from first to fourth. The pooled intervals included zero.
- "A model that predicts a nearly constant remaining useful life (RUL) over this period can have a low average error."
- Onsets are "operational definitions... None was independently observed as the first physical defect."

**ISO**: no standard text opened; the ANSI preview returned 403. Vendor pages [snippet] say ISO 20816-3 sets ALARM at baseline plus 25% of the zone B upper limit, normally capped at 1.25 times that limit. Nothing found on ISO 13373.

## Not opened
Zenodo 7766691, 6854240 and 14006163 (403 for our network); Davari 2021; Wang 2020; the ResearchGate paper; the MDPI Data version of CARE; ISO texts.
