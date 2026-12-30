# Battery cells: spread, weak-cell detection, parallel imbalance, open data

Status: written 30 Dec 2026. Tags: **[opened]** = I read the primary document or data file. **[abstract]** = only the abstract or a search index of the official page was read. **[own calc]** = computed by me from the open data file. Do not present an [own calc] figure as published by the dataset authors.

## 1. How large is the spread of resistance and capacity inside one batch?

### Takeaway
Fresh, factory-screened cells from one batch are tight: roughly 0.7% to 2% standard deviation in resistance. The tails matter more than the average: max-to-min is 5% to 25% in the sets below. A published "spread" means little without the method (1 kHz AC, 1 Hz, or a DC pulse of n seconds) and without knowing whether cells were already sorted.

### Cited Findings
- **600 Molicel INR21700-P45B cells, single production batch, 1 kHz AC four-terminal, 24 °C** [opened]. The data document says: "This dataset can be used to analyze the distribution of internal resistance and voltage across the production batch". — [Zenodo 17242656, 1 Oct 2025](https://zenodo.org/records/17242656)
  - **[own calc]** The CSV holds 598 rows, not 600 (box B01 has 98). Mean 6.436 mΩ, standard deviation 0.0463 mΩ, **coefficient of variation 0.72%**. Min 6.237, max 6.570, so max/min = **1.053**.
  - **[own calc]** Median 6.438 mΩ, robust sigma (1.4826 × MAD) 0.0415 mΩ. 10 of 598 cells are beyond 3 robust sigma, none beyond 5. For a normal distribution about 1.6 beyond 3 sigma would be expected, so the tails are heavier than normal.
  - **[own calc]** Open-circuit voltage 3.4995 V mean, 1.45 mV standard deviation, minimum 3.48095 V.
- **92 Panasonic NCR18650B cells at beginning of life, 25 °C, impedance at 50% SOC** [opened data]. — [Zenodo 8369275, 31 Jul 2023](https://zenodo.org/records/8369275); related paper [doi 10.1016/j.jpowsour.2023.233677](https://doi.org/10.1016/j.jpowsour.2023.233677) (not opened)
  - **[own calc]** Real part of impedance near 1 kHz: mean 38.55 mΩ, CV **2.05%**, max/min 1.126. Near 1 Hz: mean 48.77 mΩ, CV **1.71%**, max/min 1.100. Charge-pulse voltage step at the first sample after onset (about 0.1 s): CV 1.87%.
- **72 commercial 2.2 Ah LiFePO4/graphite cells, 15 s DC pulse at 40 A (17C), 50% SOC** [opened]: "The resistance difference between the most and least resistive cells was 24.7%. The maximum difference in capacity in this same batch of cells ... was 3.6%." — [Gogoana et al., J. Power Sources 252 (2014) 8–13](https://www.mit.edu/~bazant/papers/pdf/Gogoana_2013_J_Power_Sources.pdf)
- **1,100 fresh LiFePO4/graphite 26650 cells (Sony US26650FTC1, 3 Ah), two batches** [abstract]: relative variation 0.28% for capacity and 0.72% for impedance (ratio 1:2.2), and impedance variation does not allow a conclusion about capacity variation. — [Rumpf, Naumann, Jossen, J. Energy Storage 14 (2017) 224–243, TUM portal](https://portal.fis.tum.de/en/publications/experimental-investigation-of-parametric-cell-to-cell-variation-a/). The portal returned 403 to me; the figures come from the search index of that page.
- **5,473 fresh automotive cells measured before screening** (5.3 Ah NCA+NCM/graphite, Boston-Power Swing 5300) [opened, partial]: mean capacity 5.41 Ah, mean mass 92.0 g. "In addition, significant deviations from the normal distribution can be seen. A multimodal distribution is revealed for both capacity and mass." Capacity correlates linearly with mass. In a 198-cell subset resistance is described as approximately normal. The authors stress that most studies use fewer than 100 cells, already screened. — [Rate dependence of cell-to-cell variations of lithium-ion cells, Scientific Reports 2016](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5057166/)
- **Sample size for ageing tests** [opened]: "ageing models with 1, 2 or 3 parameters respectively required data from at least 9, 11 or 13 cells for a consistent fit. This implies researchers will need to test at least these numbers of cells at each test point". — [Dechent et al., arXiv 2107.07881](https://arxiv.org/pdf/2107.07881)

### Inferences
- The 0.72% found here for P45B equals the 0.72% impedance spread reported by Rumpf. This is a coincidence of two different products and methods, not a constant of nature.
- Resistance screening cannot stand in for capacity screening (Rumpf), and neither sees a dormant mechanical defect (section 3).

### Gaps
- Rumpf's definition of "relative variation" was not confirmed as a standard deviation. Say "relative variation" only.
- Schindler et al. (three-year production cycle, TUM) was blocked by a bot check and not read. Baumhöfer 2014 (48 cells) full text not read.

## 2. Current imbalance in parallel groups: equations

### Takeaway
At the first instant current splits by conductance (1/R). As the cells drift apart in SOC, the voltage difference pushes current back. In the linear model the *steady-state* split is set by capacity, not resistance. Resistance mismatch therefore hurts most in short, high-rate, flat-voltage-curve (LFP) use.

### Cited Findings
All equations below are from [Weng, Pannala, Siegel, Stefanopoulou, "Parallel-Connected Battery Current Imbalance Dynamics", arXiv 2211.04961](https://arxiv.org/pdf/2211.04961) [opened], for two cells a and b, each an open-circuit voltage plus a resistor, with affine OCV of slope α. R = Ra + Rb, ΔR = Ra − Rb, ΔI = Ia − Ib, Δz = za − zb.
- Cell voltage (eq. 1): `Vt = Ui(zi) − Ii·Ri`
- SOC imbalance (eq. 13): `Δz(t) = Δz0·e^(−t/τ) − κ·(e^(−t/τ) − 1)·I`
- Time constant (eq. 14): `τ = (R/α) · Qa·Qb/(Qa+Qb)`
- Gain (eq. 15): `κ = (1/α) · (Ra·Qa − Rb·Qb)/(Qa+Qb)`
- Steady state (eq. 16): `Δz_ss = κ·I`, which is zero when Ra·Qa = Rb·Qb.
- Current imbalance (eq. 18): `ΔI(t) = (2α/R)·Δz(t) − (ΔR/R)·I`. The paper labels the first term "rebalance" and the second "Ohmic".
- Reachability condition (eq. 17): `C-rate < (z_max − z_min)/(3τ)`. Paper's example: (4 Ah, 35 mΩ) and (5 Ah, 25 mΩ) give 3τ = 0.33 h; charging from 67% to 100% SOC below 1C then reaches steady state.
- Flat OCV curves (small α, LFP) give larger steady-state SOC imbalance, per the same paper.

Lifetime effect:
- "a 20% difference in cell internal resistance between two cells cycled in parallel can lead to approximately 40% reduction in cycle life when compared to two cells parallel-connected with very similar internal resistance." Mismatch definition: `Δ = (R1 − R2)/R2`. — [Gogoana et al. 2014](https://www.mit.edu/~bazant/papers/pdf/Gogoana_2013_J_Power_Sources.pdf) [opened]
  - **Limits:** six packs of two cells, 4.5C charge and discharge, LFP only, end of life at 75%. The authors expect a "balancing-out" effect for chemistries with sloped voltage curves. The least resistive cell's peak charging current rose from 9.5 A to 12 A (4.3C to 5.5C) in their model input. They found "no clear dependence of lifetime on the internal resistance of an individual cell"; the mismatch mattered.
- **Counter-evidence:** in parallel strings with matched cells (capacity differences below 1.314%, R0 differences below 0.45%), the thermal gradient decided whether cells converged or diverged: "convergent degradation with homogeneous temperatures, and (the more detrimental) divergent degradation driven by thermal gradients". — [Naylor Marlow, Chen, Wu, Communications Engineering 3:2 (2024)](https://www.nature.com/articles/s44172-023-00153-5.pdf) [opened]. The paper's review section says earlier works disagree on self-balancing.

### Inferences (mine; check the algebra before publishing)
- General instantaneous split for n cells at equal OCV: `Ik = I · (1/Rk) / Σj(1/Rj)`. This follows from Kirchhoff's law with eq. 1.
- Substituting eq. 16 into eq. 18 gives `ΔI_ss = I · (Qa − Qb)/(Qa + Qb)`. Resistance cancels: long-run current share follows capacity in this linear model. This corrects the common claim that resistance spread alone fixes current share.
- **[own calc]** Drawing random groups from the 598 real P45B resistances (20,000 draws, n-cell groups, equal OCV, no busbar resistance), current in the hardest-worked cell relative to the group average:

| cells in parallel | median excess | 99th percentile | worst draw |
|---|---|---|---|
| 2 | +0.32% | +1.47% | +2.14% |
| 4 | +0.65% | +2.33% | +3.13% |
| 10 | +1.04% | +2.89% | +3.41% |

  So for good fresh cells at uniform temperature, natural resistance spread causes small ohmic imbalance. Temperature gradients, interconnect resistance, ageing or an actual defect are needed for large ones. This cuts against "match every cell". Note that 1 kHz AC resistance understates DC resistance and was used here as a proxy.

### Gaps
- Interconnect resistance is handled in [arXiv 2508.14454](https://arxiv.org/pdf/2508.14454); found, not read.

## 3. Finding the weak cell in a pack

### Takeaway
Published lead times run from 0.7 seconds (hard external short) to "up to 17 days" (fleet data). They are not comparable: they use different fault types, reference points and test sets. Claims of "no false alarms" usually rest on very few vehicles or events.

### Cited Findings

| Method | How it works | Test set | Reported result | Limits | Source |
|---|---|---|---|---|---|
| Correlation coefficient of neighbouring cell voltages | Moving-window Pearson r; fault when r falls below 0.5; the cell shared by two low pairs is the faulty one | 4 LFP 18650 cells in series, UDDS cycle, 0.36 Ω jump-wire short on cell 4 for 1.3 s; plus simulation | Simulated detection time 0.7 s (1.1 s when the fault lasts one sample) | At rest r collapses to near zero from noise and gives false positives, so a 3 mV, 2-sample square wave is added. Window size trades sensitivity against noise. Slow, high-resistance shorts have no abrupt drop | [Xia, Shang, Nguyen, Mi, J. Power Sources 2017, OSTI copy](https://www.osti.gov/servlets/purl/1534042) [opened] |
| Pseudo open-circuit voltage difference (equivalent-circuit residual) | First difference of V corrected by I and an R0–SOC table; quantile thresholds | One cell, 10 resistor-made shorts and 1 decoy load pulse | "100% detection success rate with no missed or false alarms" | One decoy cannot establish a false-alarm rate; external resistors stand in for real shorts | [arXiv 2506.13394, 2025](https://arxiv.org/html/2506.13394v1) [opened] |
| K-means reference cell + Fréchet distance | Compares each cell with a clustered reference cell | Real vehicles; normal vehicle #C1 shown | No false or missed alarms at all sampling points of vehicle #C1 | Very few vehicles | [ACS Omega 2022, PMC9648163](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9648163/) [opened, partial] |
| Feature-augmented autoencoder + local outlier factor | Unsupervised reconstruction | Six months of data, 480 EV cells | Detects "at most 10 hours earlier ... without false alarms when compared to the existing methods" | 10 h is relative to other methods, not to the fire | [Scientific Reports 2025, PMC12117074](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12117074/) [opened, partial] |
| K-means + Bernardi heat equation | Outlier plus temperature model | see paper | 25 min advance warning for thermal runaway | "significantly reduced" false alarms, no rate in the abstract | [Sensors 2024, PMC11314762](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11314762/) [opened, partial] |
| Hierarchical: PCA + local outlier factor | Fleet data | Vehicles with thermal runaway plus 1,000 normal vehicles | "early warnings up to 17 days prior to the occurrence of thermal runaway" | "Up to" is the best case; abstract gives no false-alarm rate | [SAE 2026-01-7006](https://saemobilus.sae.org/papers/a-hierarchical-fault-detection-method-lithium-ion-batteries-in-real-world-vehicle-applications-2026-01-7006) [abstract] |
| Dynamical autoencoder (DyAD) | Learns normal charging response | 690,000+ charging snippets, 347 EVs (55 faulty) | 16–33% AUROC gain over other algorithms | Authors: "it is difficult to determine the forecast horizon" | [Nature Communications 14:5940, 2023](https://www.nature.com/articles/s41467-023-41226-5) [opened] |

- **Simple statistics fail on fleet data.** DyAD caption: "Normal and abnormal EVs are poorly differentiated with canonical features such as the variance in cell voltage, current, or temperature". Estimated EV battery fault rate: 0.038% to 0.075%, from 1.2 million EVs. Fault cost 1 to 5 million CNY, inspection cost 8 to 55 thousand CNY per vehicle. — [same paper](https://www.nature.com/articles/s41467-023-41226-5) [opened]
- **A real miss.** Xia et al. cite a case where the on-board system recorded a voltage drop and recovery but raised no flag: "When the fault was recognized 17 minutes later, the start of fire was inevitable." — [OSTI copy](https://www.osti.gov/servlets/purl/1534042) [opened]
- **Threshold trade-off**, same paper: a large voltage-difference threshold misses the drop; a small one "can easily lead to false positive detection due to inconsistencies in battery states and parameters."
- **Factory electrical tests cannot see dormant defects.** "By definition, latent defects have no electrochemical signature" before they activate (rest paraphrased); and on self-discharge/OCV tests: "while this test can detect shorts present at the time of the test, it cannot detect latent defects ... In our opinion, measuring post-formation open-circuit voltage is necessary but insufficient for quality inspection during battery production." The authors add that the test takes days. — [Attia, Moch, Herring, arXiv 2403.01065; Nature Communications 16 (2025)](https://arxiv.org/pdf/2403.01065) [opened]. **Conflict of interest:** the authors work at Glimpse, which sells cell X-ray inspection.

### Inferences
- **Base-rate arithmetic (mine):** at a 0.05% fault rate, 100,000 vehicles hold 50 faulty ones. A detector with 1% false positives flags about 1,000 healthy vehicles, about 20 for each real fault even with perfect detection. This is the strongest argument for confirming a flag with a second, independent measurement.
- **Suggested method for an article:** (1) `dk(t) = Vk(t) − median(Vj(t))`; (2) regress dk on current to split a resistance-like slope from a constant offset; (3) use correlation or slope change for abrupt faults and drift of rest-voltage offset for slow leakage. Demonstrate on dataset D2 below.

### Gaps
- Sample entropy and incremental capacity: no paper opened with a lead time and a false-alarm rate. Do not cite figures for them.
- A preprint reporting 1.85% and 1.64% false alarms ([preprints.org 202609.1146](https://www.preprints.org/manuscript/202609.1146/v1)) was seen in search only and blocked on opening. Unverified.
- An Energies (Dec 2024) claim of locating micro shorts within 200 s was seen in search only. Unverified.

## 4. Datasets downloadable without login, under about 300 MB

### Takeaway
Best pair: **D1** (natural resistance spread, 598 cells, 5 MB) and **D2** (real pack voltages with persistent outlier cells, 19 MB). I downloaded and read both in full. No small, clean pack dataset with a labelled injected fault was found.

### Cited Findings (direct URLs tested 30 Dec 2026)

| ID | Content | Size | Licence | Direct file URL | Check |
|---|---|---|---|---|---|
| D1 | P45B resistance and voltage, 598 cells, one batch, `AllData.csv` (Cell_ID, R_mOhm, Voltage_V, Temp_degC, box) + method PDF | 5.3 MB | CC BY 4.0 | https://zenodo.org/api/records/17242656/files/P45B%20Cell%20Internal%20Resistance%20Mapping.zip/content | Downloaded, parsed |
| D2 | Grid storage plant: 600 CSV files, 8 series cells per battery; 8 cell voltages, 8 temperatures, current; cells numbered up to 240 | 19.2 MB | CC BY 4.0 | https://zenodo.org/api/records/18471156/files/BatteryData.zip/content | Downloaded, parsed. No labels, sampling interval or chemistry stated; uploader is "Idea, Slam", so provenance is weak |
| D3 | 92 NCR18650B cells: pulse, pseudo-OCV, impedance as CSV | 18.3 MB in 13 files | **None stated on record**; ask the authors before redistribution | https://zenodo.org/api/records/8369275/files/Z_real.csv/content (also `Z_imag.csv`, `f.csv`, `pulse_pos_voltage.csv`, `pulse_pos_time.csv`, `pocv_dc.csv`, same pattern) | 7 files returned 200; 4 parsed |
| D4 | Battery-swapping fleet: features for 128,000+ devices, raw cell voltages for a predefined subset, multi-fault | 155.9 MB (RAR) | CC BY 4.0 | https://zenodo.org/api/records/18328701/files/DataForPub.rar/content | URL responds; readme read; archive not unpacked |
| D5 | One module of a grid storage system, half a year, paired with text reports | 155.1 MB JSON | CC BY 4.0 | https://zenodo.org/api/records/18158360/files/data_for_module%231.json/content | URL responds; not parsed |
| D6 | Parallel-string ageing under thermal gradients: OCV fits, impedance | 20.1 MB and 257.4 MB (raw data is 16.2 GB) | CC BY 4.0 | https://zenodo.org/api/records/10207731/files/OCV_Fitting.zip/content and https://zenodo.org/api/records/10207731/files/EIS.zip/content | URLs respond; not unpacked |
| D7 | Two self-describing pack datasets (LiBER NMC, RESU10), HDF5 with assembly hierarchy | 10.0 MB and 1.3 MB | CC BY 4.0 | https://zenodo.org/api/records/25230974/files/BASE_demo_LiBER_pack_production.h5/content | URL responds; not parsed |

What D2 shows **[own calc]** (deviation from the median of the other 7 cells in the same battery):
- Typical cell: mean offset under about 1 mV, and a median peak deviation of about 6 to 9 mV per file.
- **Cell 22** is the clearest outlier. In the folders named 02-03 and 03_04 it peaks about 91 to 117 mV *above* its neighbours in 16 of 17 files (the last file, which stays below 3.28 V, does not show it), with a mean offset mostly between −0.3 and −1.3 mV. In folder 05_06 it falls up to 105 mV *below* them, with a mean offset of −6.0 to −7.1 mV.
- **Cell 225** sits at a steady −2.2 to −2.6 mV in nearly all 02-03 and 03_04 files, then changes to between −1.0 and +1.2 mV in 05_06.
- **Cell 115** holds +2.1 to +2.7 mV and a current slope near −10 µV/A (about 10 µΩ lower or higher than its neighbours depending on the undocumented current sign), falling to about +0.2 mV in 05_06.
- **Do not call cell 22 "faulty".** There is no label. The change could be ageing, balancing, sensor or module replacement. Folder names look like month ranges, but the record does not say so.
- Good article point: a mean-voltage alarm would miss cell 22 in the first two periods; the peak deviation shows it.

Other sets, with a problem:
- 28 returned LFP systems, 8 series cells, up to 5 years: ideal content, but 1,668 MB and CC BY-**NC** — [Zenodo 13715694](https://zenodo.org/records/13715694). All systems showed "some form of unsatisfactory behavior and were returned"; the authors call the set biased.
- DyAD EV data, brand 3 (55.5 MB) and brand 2 (236.9 MB) — [figshare 23659323](https://figshare.com/articles/dataset/23659323). Direct file links returned **403** to me and the licence field is empty. Test in a browser.
- Parallel modules, full factorial (4 cells, NCA/NMC, interconnect 0 or 3 mΩ, 10/25/40 °C; 54 test conditions) — [Mendeley zh58byr53c](https://data.mendeley.com/datasets/zh58byr53c/1), described in [Data in Brief 53:110227](https://pmc.ncbi.nlm.nih.gov/articles/PMC10907183/). Page opens (200); no direct file URL worked and total size is unknown. Best content for section 2 if a manual download works.
- Internal-short voltage forecasting, 439 MB, licence "other-open" — [Zenodo 7703318](https://zenodo.org/records/7703318). Over the size limit.

## 5. Recall cases: few bad cells, very large consequences

### Takeaway
In the Bolt case two rare defects had to meet in one cell; about 1% of vehicles were estimated to be affected, yet every vehicle was recalled. The 2026 cases show the opposite lever: production records good enough to name individual vehicles.

### Cited Findings
**Chevrolet Bolt**
- "The root cause is the simultaneous presence of two rare manufacturing defects in the same battery cell. The condition appears to be aggravated by routinely charging the battery to a full or nearly full state of charge after it has been substantially depleted." Estimated percentage with defect: 1%. — [NHTSA Part 573, 21V-560](https://static.nhtsa.gov/odi/rcl/2021/RCLRPT-21V560-6162.PDF) [opened]
- The defects: "a torn anode tab and folded separator – present in the same battery cell". — [GM, 20 Aug 2021](https://news.gm.com/home.detail.html/Pages/news/us/en/2021/aug/0820-bolt.html) [opened]
- US vehicles: 57,414 (2017–2019, amended 21V-560: [link](https://static.nhtsa.gov/odi/rcl/2021/RCLRPT-21V560-3053.PDF)) plus 52,417 (2020–2022, 21V-650: [link](https://static.nhtsa.gov/odi/rcl/2021/RCLRPT-21V650-8274.PDF)) = 109,831 (my sum). Another 21V-650 version says 52,414.
- **The first remedy missed.** Recall 20V-701 used diagnostics and on-board software to find suspect modules; two vehicles that had received it were then reported burned in July 2021 (battery confirmed as likely source in one; the other could not be inspected). — [21V-560](https://static.nhtsa.gov/odi/rcl/2021/RCLRPT-21V560-6162.PDF) [opened]
- **Scope came from supplier data that proved incomplete.** "GM defined the scope of its July 2021 recall based on data and analysis provided to GM by LG, which indicated that the underlying defect was specific to this vehicle population." Later teardowns showed both defects outside it. — [21V-650](https://static.nhtsa.gov/odi/rcl/2021/RCLRPT-21V650-4541.PDF) [opened]
- Fires: 24 crash/fire reports after removing duplicates (12 to NHTSA, 19 to GM), 1 injury, 0 deaths, population 86,172. These are *reports*, not confirmed battery fires. — [NHTSA PE20-016 closing resume, 7 Feb 2022](https://static.nhtsa.gov/odi/inv/2020/INCLA-PE20016-1161.PDF) [opened]
- Cost: a recovery "that will offset $1.9 billion of $2.0 billion in charges associated with the recalls." — [GM, 12 Oct 2021](https://news.gm.com/home.detail.html/Pages/news/us/en/2021/oct/1012-boltev.html) [opened]

**Hyundai Kona**
- 4,696 US vehicles, 1% estimated defective. "A folded Anode tab in the battery cell could allow the Lithium plating on the Anode tab to contact the Cathode resulting in an electrical short." — [21V-127](https://static.nhtsa.gov/odi/rcl/2021/RCLRPT-21V127-4027.PDF) [opened]
- The March 2020 software update for early detection was followed by fires in two updated vehicles (17 Oct 2020; Jan–Feb 2021). Hyundai was "unsuccessful in duplicating the actual fire condition". No US fires known. — [Chronology, RMISC-21V127-8743](https://static.nhtsa.gov/odi/rcl/2021/RMISC-21V127-8743.pdf) [opened]. Press reports say LG disputed the folded-tab cause; not checked at source.

**2024–2026**
- Samsung SDI plug-in packs: 180,196 US vehicles (FCA 155,096; Ford 20,484; Audi 4,616), 1% estimated. Ford's text: "variability in the battery cell supplier's production process may result in the cell's cathode inducing micro-defects and/or local stresses in the cell's separator layer." — [25E-007](https://static.nhtsa.gov/odi/rcl/2025/RCLRPT-25E007-3917.PDF) [opened]
- Jeep 4xe: expanded to 320,065 vehicles on 30 Oct 2025; vehicles repaired under 24V-720 and 23V-787 "will need to have the new remedy performed." — [25V-741 letter](https://static.nhtsa.gov/odi/rcl/2025/RCAK-25V741-3758.pdf) [opened]. Fire counts conflict in the press (19 versus 10); not verified.
- Volvo EX30: lithium plating from "a process deviation". US population cut from 189 to 161: "new information derived from production X-ray data allowing vehicles to be removed from the recall population." — [26V-103, 6 May 2026](https://static.nhtsa.gov/odi/rcl/2026/RCLRPT-26V103-1451.pdf) [opened]. The global total of 40,323 is from press only.
- SK On cells: Hyundai recalled exactly **6** IONIQ 5 cars after "developing logic to review historical records for identifying potentially misaligned electrodes" and "Using the traceability data provided by HMC and the supplier". Estimated defective: 100%. — [26V-432](https://static.nhtsa.gov/odi/rcl/2026/RCLRPT-26V432-6535.pdf) [opened]. Kia recalled 8 — [26V-431](https://static.nhtsa.gov/odi/rcl/2026/RCLRPT-26V431-8221.pdf) [opened].

### Inferences
- 109,831 vehicles at an estimated 1%, against 6 vehicles at 100%: a striking contrast in what cell-level records can do. It is not a controlled comparison; the defects and dates differ.

### Gaps
- GM's SEC filing text could not be opened. Use the GM press release for cost.

## 6. Ageing tests, early prediction, and when more testing is not worth it

### Cited Findings
- 124 commercial LFP/graphite cells, 72 fast-charge conditions, lives of 150 to 2,300 cycles. "Our best models achieve 9.1% test error for quantitatively predicting cycle life using the first 100 cycles ... and 4.9% test error using the first 5 cycles for classifying cycle life into two groups." Log variance of ΔQ(100−10) against life: correlation −0.93, with the shortest-lived battery excluded. — [Severson et al., Nature Energy 2019](https://www.nature.com/articles/s41560-019-0356-8) [opened]
- **Limit:** one cell model (A123 APR18650M1A, 1.1 Ah), one chemistry, one failure regime. NMC cells in a later study "do exhibit significant capacity loss during early cycling", unlike Severson's. — [Sulzer et al., arXiv 2010.07460](https://arxiv.org/pdf/2010.07460) [opened, partial]
- Time saved: 224 protocols in 16 days "compared with over 500 days using exhaustive search without early prediction". One cell to failure takes about 40 days in that set-up. — [Attia et al., Nature 2020](https://www.nature.com/articles/s41586-020-1994-5) [opened]
- **More of the wrong test does not help.** 92 cells, 47 dynamic profiles, 24 months: constant-current tests underestimated life by up to 38%. — [Dynamic cycling enhances battery lifetime, Nature Energy 2024](https://www.nature.com/articles/s41560-024-01675-8) [opened]
- **Full inspection can cost too much.** It "may add too much operating cost for expensive tests"; sampling is suitable "where 100% detection would add an unacceptably high operating expense." — [Attia, Moch, Herring](https://arxiv.org/pdf/2403.01065) [opened]

### Inferences (strongest counter-arguments)
1. Fresh-cell resistance spread is often too small to matter electrically (section 2 table); tighter matching buys little there.
2. At fault rates near 0.05%, false alarms dominate unless a second test confirms them.
3. Electrical tests at the factory cannot see dormant defects, so repeating them adds cost without coverage. Imaging or process records add new information.
4. Longer ageing tests under an unrealistic load give a precise answer to the wrong question.
