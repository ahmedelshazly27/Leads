# Machine health: wear detection from vibration, motor current and temperature

Verified by opening sources on 2026-12-30 unless a line says otherwise. Three evidence labels are used:
- **[Opened]** I read the full text or official page.
- **[Second-hand]** the number is reported by a paper I opened, about a paper I could not open.
- **[Own check]** I computed it from the CWRU files downloaded from the official site. This is new work, not a published result.

Abbreviations: CWRU = Case Western Reserve University; DE/FE = drive end/fan end; IR/OR/B = inner-race/outer-race/ball fault; AUROC = area under the ROC curve (0.5, or 50%, is a coin flip).

## 1. CWRU leakage: which papers, which splits, what before/after?

### Takeaway
On one fixed protocol, CWRU macro AUROC is 99.79-100% when the test signals come from bearings seen in training, and 63.17-64.34% when they do not. Splitting by motor load does not fix leakage, because the same physical faulty bearing is reused at all four loads.

### Cited Findings

**How the dataset was made**
- "Single point faults were introduced to the test bearings using electro-discharge machining with fault diameters of 7 mils, 14 mils, 21 mils, 28 mils, and 40 mils (1 mil=0.001 inches)." SKF bearings carry the 7/14/21 mil faults, "NTN equivalent bearings" the 28 and 40 mil faults. The rig is a 2 hp motor, torque transducer/encoder and dynamometer. Speed and horsepower "were recorded by hand." [Opened] — [CWRU, Apparatus & Procedures](https://engineering.case.edu/bearingdatacenter/apparatus-and-procedures)
- Fault depth is not constant: 0.011 in for the SKF 7/14/21 mil faults, 0.050 in for the NTN 28 mil inner race, 0.150 in for the NTN 28 mil ball. [Opened] — [CWRU, Fault Specifications](https://engineering.case.edu/bearingdatacenter/fault-specifications)
- The rig was built "to characterize the performance of IQ PreAlert, a motor bearing condition assessment system developed at Rockwell", not as a machine-learning benchmark. [Opened] — [CWRU, Project History](https://engineering.case.edu/bearingdatacenter/project-history)
- Nominal conditions: loads 0/1/2/3 hp at about 1797/1772/1750/1730 rpm. Outer-race faults at 3:00 and 12:00 exist only for 7 and 21 mil, not 14 mil. The 28 mil set has no outer race file. [Opened] — [CWRU, 12k Drive End data](https://engineering.case.edu/bearingdatacenter/12k-drive-end-bearing-fault-data)

**Main source: Vieira, Bauler, Rosa, Silva, "Towards a more realistic evaluation of machine learning models for bearing fault diagnosis", arXiv:2509.22267 (v5, 6 July 2026; Federal University of Santa Catarina)** [Opened, v5 PDF]

CWRU protocol: 12 groups, A-L = 3 fault sizes (7/14/21 mil) x 4 loads, drive-end faults only. Each group holds 3 signals (IR, OR, B). Train on one group, then change only the test set. The model is WDCNN (a wide-kernel 1-D convolutional network). Healthy signals are excluded from this experiment "due to the difficulty of avoiding data leakage when they are used."

| Split (Table 13, macro AUROC) | Time | Frequency | Envelope |
|---|---|---|---|
| No leakage (test on other fault sizes = other bearings) | 63.17% ± 10.84 | 64.34% ± 9.29 | 63.89% ± 9.26 |
| Bearing-level leakage (same bearing, other loads) | 100.00% ± 0.00 | 99.96% ± 0.13 | 99.79% ± 0.54 |
| Segmentation-level leakage (first 80% train, last 20% test of the same recording) | 100.00% ± 0.00 | 100.00% ± 0.00 | 100.00% ± 0.00 |

— [arXiv:2509.22267](https://arxiv.org/pdf/2509.22267)
- "Notably, a model trained using only a single signal from a single bearing for each fault type is able to achieve perfect performance when evaluated on other signals from those same bearings under different operating conditions." — [arXiv:2509.22267](https://arxiv.org/pdf/2509.22267)
- The model trained on group A (7 mil, 0 hp, time input) falls from perfect to 94.8% (inner), 53.9% (outer) and 78.7% (ball) AUROC on unseen bearings. — [arXiv:2509.22267](https://arxiv.org/pdf/2509.22267)
- "the model may simply memorize the bearing identity and its associated fault label, rather than learning robust fault signatures that generalize to unseen bearings." — [arXiv:2509.22267](https://arxiv.org/pdf/2509.22267)
- Same design on other datasets, time-domain input: Paderborn 54.25% (no leak), 86.88% (split by condition), 98.57% (split by repetition), 98.56% (split by segment). Ottawa UORED: 87.25%, 90.23% (bearing leak), 99.88% (segment leak). The size of the inflation therefore depends on the dataset. — [arXiv:2509.22267, Tables 11-12](https://arxiv.org/pdf/2509.22267)
- **CWRU is not hopeless when split fairly.** With the paper's full leak-free benchmark (more training bearings than the one-group experiment above), CWRU macro AUROC is: WDCNN 63.22% ± 10.24 (time), 70.90% ± 8.95 (frequency), 74.51% ± 9.43 (envelope); random forest on time + envelope features 85.06% ± 8.92; SVM 81.06% ± 6.76. Useful targets for a reproduction. — [arXiv:2509.22267, Table 10](https://arxiv.org/pdf/2509.22267)
- **Critique of earlier work:** naive before/after comparisons are confounded, because a bearing-wise split also trains on fewer bearings. Their fix is to keep "the exact trained model" fixed and change only the test set. — [arXiv:2509.22267](https://arxiv.org/pdf/2509.22267)
- **Prevalence:** the paper reports, from a prior review, that "40 out of 41" CWRU studies used designs open to similarity bias. In its own survey of 18 papers from 2025, most still leaked, with reported scores of >94% to 100%. — [arXiv:2509.22267, Table 1](https://arxiv.org/pdf/2509.22267)
- **Leakage changes which model looks best.** In their synthetic test, the best achievable accuracy is 90.30%, yet leaked test sets exceed it. Logistic regression looks better under leakage; the decision tree is better on valid data with 4 or more training bearings. — [arXiv:2509.22267, sec. 3.2](https://arxiv.org/pdf/2509.22267)

**Papers with exact before/after accuracies**
- Hendriks, Dumond & Knox (2022): seven classes, deep convolutional networks "achieved 95% classification accuracy in the division by load and now achieve a more realistic performance of 53% accuracy in the division by fault size." [Second-hand; original paywalled] — [Rosa, Braga & Silva, arXiv:2407.14625, 19 July 2024](https://arxiv.org/pdf/2407.14625)
- Abburi et al. (2023): train on DE faults, validate on FE 7/14 mil, test on FE 21 mil. "For the Naive Bayes model, the accuracy dropped from 85.8% to 69.5%" against a random split. [Second-hand] — [Rosa et al., arXiv:2407.14625](https://arxiv.org/pdf/2407.14625)
  - Correction: one search summary attributed the 85.8→69.5 figure to Hendriks. The opened paper attributes it to Abburi.
- Wheat, von Mohrenschildt, Habibi & Al-Ani, IEEE Access 12:169879-169895 (2024): "over a 40% drop in accuracy" depending on the split. This is on **McMaster and Paderborn data, not CWRU**. Of 55 earlier papers using Paderborn, "ten are identified as likely to be affected and only six properly address the problem." [Abstract opened; full text not] — [McMaster Experts record](https://experts.mcmaster.ca/display/publication3490310), DOI 10.1109/access.2024.3497716
- Knap, Jachymczyk & Lalik (AGH Krakow), PHM Society Europe paper, also warns: "Even condition-wise splits can remain problematic because the same faulty bearings may be measured under multiple operating conditions, allowing bearing identity to leak across partitions". Its own benchmark enforces only recording-level separation. [Opened] — [PHM Society](https://papers.phmsociety.org/index.php/phme/article/download/4924/2931)

**The healthy-class trap**
- CWRU has only one healthy bearing configuration: "It should be emphasized that any division of the healthy bearing configuration necessarily results in data leakage." Hendriks put healthy 1/2/3 hp files in the 7/14/21 mil subsets, so the healthy class still leaked. [Opened] — [Rosa et al., arXiv:2407.14625, sec. 3.3](https://arxiv.org/pdf/2407.14625)
- Rosa's fix: ask three yes/no questions (inner? outer? ball?) per location. Pick one random fault size per location and type for test, put **all** healthy recordings in test only, and train on the rest. This gives 36 possible splits. — [Rosa et al., arXiv:2407.14625](https://arxiv.org/pdf/2407.14625)
- With that more diverse training set, the outcome is far better than 63%. At 90% true-positive rate, false-positive rates are 9.2% (ball), 15% (inner) and 16.5% (outer). — [Rosa et al., arXiv:2407.14625](https://arxiv.org/pdf/2407.14625)

**Known defects in the CWRU files**

[Own check] of the 12k DE, 48k DE and normal `.mat` files, 2026-12-30 (`scipy.io.loadmat`, MD5 of arrays, count of samples at the extreme value). Files come from the [official download pages](https://engineering.case.edu/bearingdatacenter/download-data-file).
- `99.mat` (Normal_2) also contains all of `98.mat` (`X098_DE_time`, `X098_FE_time`), byte-identical. A loader that takes the first `DE_time` key loads the 1 hp file twice.
- `217.mat` (48k IR021_3) also contains `X215_*`, byte-identical to `215.mat` (IR021_2). Same trap.
- `174.mat` (48k IR014_0) has its data under `X173_*` names and holds only 63,788 samples, against roughly 380,000-490,000 in its neighbours.
- `175.mat` (48k IR014_1) contains extra `X217` arrays.
- `98.mat` and `99.mat` have no RPM variable. Files `3001`-`3008` (28 mil) have only a DE channel, no RPM, and internal names X048-X059.
- **Clipping:** several 48k DE files hit an identical ±3.418 limit repeatedly: `228.mat` 26 times high/10 low, `229.mat` 45/32, `215.mat` 10/9, `191.mat` 5/4. I saw no repeated-extreme clipping in the 12k DE files.
- **The normal baseline is sampled at 48 kHz, not 12 kHz.** The normal-data page states no rate. Read as 48 kHz, all four files show a line at 119.8-120.0 Hz regardless of speed (twice 60 Hz mains), plus shaft harmonics at 29.91/59.82/89.78 Hz for the 1797 rpm file. Read as 12 kHz, the line would sit at about 30.0 Hz at every speed, which is not physical. Mixing 48k normal with 12k fault data without resampling gives a classifier a free cue.

Published audit: Smith & Randall, "Rolling element bearing diagnostics using the Case Western Reserve University data: A benchmark study", *Mechanical Systems and Signal Processing* 64-65:100-131 (Dec 2015), DOI 10.1016/j.ymssp.2015.04.021. **I could not open it.** Search metadata says it applies three established techniques to the whole dataset and identifies "data problems and anomalies". Do not attribute file-level claims to it without the PDF.

### What a fair CWRU protocol needs
(synthesis of the sources above; the last four items also draw on the own check)
1. Define the unit as the physical bearing: location x fault type x fault size (plus manufacturer). All loads, both sample rates, both accelerometers and all windows of that unit go to one side.
2. Split before windowing, overlap, normalisation or feature selection. Fit scalers on training data only.
3. Report four rungs with the same model: random window → by time within a recording → by load → by bearing (fault size). Keep the trained model fixed and change only the test set where possible. Otherwise state how many bearings each rung trains on.
4. Healthy class: either drop it and classify fault type, or use Rosa's multi-label set-up with healthy only in test. Never report "healthy vs faulty" from one healthy pair as a generalisation result.
5. Treat the three outer-race positions (3:00, 6:00, 12:00) of one size as one unit. CWRU does not say whether the same bearing was re-mounted, so grouping is the safe choice. Vieira uses only the 6:00 ("Centered") files.
6. Use 7/14/21 mil only for the main result. The 28 mil bearings differ in maker, depth and channels, so size is confounded with brand.
7. With 3 fault sizes there are only 3 folds. Report every fold and the spread, not just a mean (Vieira's no-leak spread is about ±9-11 points).
8. State chance level. Prefer macro AUROC or macro-F1 to accuracy when classes are unbalanced.
9. Select variables by file number, not by "first key". Resample normal data from 48k to 12k with an anti-alias filter. Do not count 12k and 48k recordings of one condition as independent.
10. Include a physics baseline (envelope spectrum at BPFO/BPFI) that needs no training.

### Inferences
- "By fault size" is also a severity shift: the test asks for a new bearing *and* a new defect size. Part of the 100→63 fall is honest difficulty with unseen severity, not only lost memorisation. CWRU cannot separate the two, because it has one bearing per type and size.
- Fair headline: "a published CWRU score near 100% tells you little about the next bearing". Not fair: "machine learning does not work on bearings". Rosa's results with more varied training bearings contradict that.

### Gaps
- Hendriks 2022, Abburi 2023 and Smith & Randall 2015 were not opened (paywall or blocked). Their numbers above are second-hand.
- Vieira et al. report they "were unable to reproduce" the 98.3% multiclass accuracy that the original Paderborn paper reported with a bearing-wise split. Evidence that good bearing-wise results are possible exists but is contested.

## 2. Bearing signal processing: formulas, coefficients, slip

### Takeaway
A local bearing defect produces repeated impacts at a rate fixed by geometry. Envelope analysis recovers that rate from a high-frequency resonance band. It needs no fault training data, and on CWRU it cleanly identifies some bearings and fails on others.

### Cited Findings

**Formulas** (n = number of balls, d = ball diameter, D = pitch diameter, φ = contact angle, fr = shaft speed in Hz)
- BPFO (outer race) = (n·fr/2)·(1 − (d/D)·cos φ)
- BPFI (inner race) = (n·fr/2)·(1 + (d/D)·cos φ)
- FTF (cage) = (fr/2)·(1 − (d/D)·cos φ)
- BSF (ball spin) = (D·fr/(2d))·(1 − ((d/D)·cos φ)²)

[Opened through a fetch tool; the page renders these as images, so I also checked them numerically against CWRU's table] — [MathWorks, Rolling Element Bearing Fault Diagnosis](https://www.mathworks.com/help/predmaint/ug/Rolling-Element-Bearing-Fault-Diagnosis.html)

**CWRU coefficients (multiples of shaft speed)** [Opened] — [CWRU, Bearing Information](https://engineering.case.edu/bearingdatacenter/bearing-information)

| | Ball dia. (in) | Pitch dia. (in) | Inner | Outer | Cage | Rolling element |
|---|---|---|---|---|---|---|
| Drive end, SKF 6205-2RS JEM | 0.3126 | 1.537 | 5.4152 | 3.5848 | 0.39828 | 4.7135 |
| Fan end, SKF 6203-2RS JEM | 0.2656 | 1.122 | 4.9469 | 3.0530 | 0.3817 | 3.9874 |

- [Own check] With φ = 0 and n = 9 (DE), the formulas give 3.58478, 5.41522, 0.39831 and BSF 2.35672. n = 8 reproduces the FE row. **CWRU's "rolling element" 4.7135 is therefore 2 x BSF**, because a ball defect strikes both races once per spin. Code that treats 4.7135 as BSF looks for the wrong line.
- At 1797 rpm (29.95 Hz), DE BPFO ≈ 107.4 Hz and BPFI ≈ 162.2 Hz (arithmetic from the table).

**Methods**
- **Envelope analysis:** band-pass around a resonance; take the Hilbert transform to get the analytic signal; take its magnitude (the envelope); remove the mean; take the Fourier transform; read amplitudes at BPFO, BPFI and 2xBSF. Source text: "Hilbert transform is applied to the AM signal to obtain the analytic signal". [Opened through a fetch tool] — [Kim, An & Choi, "Diagnostics 101", *Applied Sciences* 10(20):7302, 19 Oct 2020](https://mdpi.com/2076-3417/10/20/7302)
- **Why the raw spectrum is not enough:** "the envelope signal produced by amplitude demodulation conveys more diagnostic information"; and "the envelope spectrum of a normal bearing signal does not show any significant peaks at BPFO or BPFI." — [MathWorks](https://www.mathworks.com/help/predmaint/ug/Rolling-Element-Bearing-Fault-Diagnosis.html)
- **Spectral kurtosis:** K(f) = ⟨|S(t,f)|⁴⟩ / ⟨|S(t,f)|²⟩² − 2, where S is the short-time Fourier transform and ⟨·⟩ a time average. It is near 0 for stationary Gaussian noise and high in bands with impulses, so it selects the band to demodulate. Formula from [Kim et al. 2020](https://mdpi.com/2076-3417/10/20/7302); "Kurtogram and spectral kurtosis compute kurtosis locally within frequency bands" and "are powerful tools to locate the frequency band that has the highest kurtosis" from [MathWorks](https://www.mathworks.com/help/predmaint/ug/Rolling-Element-Bearing-Fault-Diagnosis.html)
- **Limit:** "Selecting informative frequency bands (IFBs) in the presence of impulsive noise is notably challenging." Random impacts from the process also raise kurtosis. [Abstract opened] — [Hebda-Sobkowicz, Zimroz, Kumar & Wyłomańska, arXiv:2502.11192, 16 Feb 2025](https://arxiv.org/abs/2502.11192)

**What a training-free envelope check finds on CWRU** [Own check]

12k DE files, one fixed 2-5.9 kHz band, squared envelope. Values are peak height over local median at the first defect line, across loads 0-3.

| Fault | Expected line | Peak/median range | Reading |
|---|---|---|---|
| IR 7 mil | BPFI | 184-273 | very clear |
| IR 14 mil | BPFI | 65-121 | clear |
| IR 21 mil | BPFI | 91-122 | clear |
| OR 7 mil 6:00 / 3:00 / 12:00 | BPFO | 432-657 / 266-420 / 59-108 | very clear |
| OR 21 mil 6:00 / 3:00 / 12:00 | BPFO | 38-51 / 56-77 / 66-102 | clear |
| **OR 14 mil 6:00** | BPFO | **3-9** (BPFI is higher, 5-17) | not found at the expected line |
| **B 7 / 14 / 21 mil** | 2xBSF | **4-5 / 2-4 / 3-7** | not found |
| IR 28 mil (NTN) | BPFI | 4-12, at 5.32x not 5.415x | weak; line sits off the SKF coefficient |

- This is a likely physical reason why cross-bearing tests fail: the bearings within one fault class do not share one signature.
- **Slip, measured:** for the clear cases the BPFO line sits at 3.591-3.600x shaft speed (theory 3.5848, +0.2 to +0.4%) and BPFI at 5.398-5.413x (theory 5.4152, −0.04 to −0.3%). Search in a small window around the calculated line, not at one exact bin.

### Inferences
- The offsets above partly reflect hand-recorded or rounded rpm, so they are an upper bound on slip rather than a clean measure of it.
- OR 14 mil fails even the physics check in this band. A learned model that scores 100% on it under a random split is very likely using something other than the outer-race fault frequency.

### Gaps
- The often-quoted "1-2% random slip" (usually credited to Randall & Antoni, "Rolling element bearing diagnostics—A tutorial", *MSSP* 25:485-520, 2011) is **not verified**. I could not open that paper legitimately. Use the measured figures or omit the number.
- The fetch tool returned Kim et al.'s BPFO/BPFI equations with plus and minus signs swapped, and BSF without the factor 2. I could not tell whether the paper or the extraction is wrong. Take formulas from the MathWorks page, which match CWRU's numbers.
- My envelope check used one fixed band and no kurtogram or pre-whitening. A tuned method may recover some of the "not found" cases. Say "in our simple check", not "undetectable".

## 3. Robot joints: friction, motor torque/current, temperature and load

### Takeaway
Robot gear wear shows up as changed friction, which can be read from motor torque without extra sensors. But temperature moves friction by about as much as wear does. The working answers are to model temperature and load explicitly, or to compare identical motions at matching temperature.

### Cited Findings

**Friction model: Bittencourt, Wernholt, Sander-Tavallaey & Brogårdh, "An Extended Friction Model to capture Load and Temperature effects in Robot Joints"** (Linköping University / ABB; joint 2 of an ABB IRB 6620, 150 kg payload; the PDF copy shows no date or venue, so confirm the year before citing) [Opened] — [PDF](https://typeset.io/pdf/an-extended-friction-model-to-capture-load-and-temperature-f0qbij6zax.pdf)
- Standard speed-only (Stribeck) model M0, φ̇ = motor speed:
  τ_f(φ̇) = [F_c + F_s·exp(−|φ̇/φ̇_s|^α)]·sign(φ̇) + F_v·φ̇
  (F_c Coulomb, F_s standstill, F_v viscous friction, φ̇_s Stribeck speed)
- Extended model M*, adding load torque τ_m and joint temperature T (α fixed at 1.3):
  τ_f = {F_c0 + F_c,τm·|τ_m|} + F_s,τm·|τ_m|·exp(−|φ̇/φ̇_s,τm|^1.3) + {F_s0 + F_s,T·T}·exp(−|φ̇/(φ̇_s0 + φ̇_s,T·T)|^1.3) + {F_v0 + F_v,T·exp(−T/T_V0)}·φ̇
- How to measure it without a gravity model: drive the joint at the same constant speed both ways through the same angle, then
  **τ_f = (u⁺ − u⁻)/2**, where u is the motor torque reference. Their routine used 12 speeds in both directions, took 2 min 15 s, sampled at 2 kHz, with "similar results" down to 220 Hz.
- Result: mean absolute error 3.39x10⁻³ against 2.07x10⁻² for M0; maximum error 1.86x10⁻² against 7.09x10⁻² (torques normalised to maximum manipulation torque). Abstract: "reducing the average error a factor of 6 when compared to a standard static friction model."
- What mattered: temperature (50 curves, 38.0-81.2 °C) and load torque (50 curves, −0.73 to 0.44) were significant and roughly independent of each other. Joint angle (8.4-59.0°) had "little effects". Perpendicular load had no significant effect, but over a narrow range.
- Direction of the effects: load raises Coulomb and standstill friction linearly. Heat raises standstill friction and lowers viscous friction roughly exponentially. **The same warm-up therefore pushes friction up at low speed and down at high speed.**
- Thermal time constant of the joint: 3.04 h. They waited more than 6.08 h (2κ) for equilibrium.
- Stated limit: "Up to date, torque- and joint temperature sensors are not available in standard industrial robots."

**Wear against temperature**
- ABB patent US 10,539,499 B2, "Condition monitoring of an industrial robot" (inventors Sander-Tavallaey, Saarinen, Andersson, Bittencourt; priority 3 Oct 2011; granted January 2020): "**The effect of the joint temperature T on the torque τ is in fact comparable to that caused by the wear level w. The problem of robust monitoring of the wear level w is therefore challenging.**" [Opened; manufacturer's patent, not peer reviewed] — [Google Patents](https://patents.google.com/patent/US10539499)
- Method: run the *same* task, estimate the distribution of joint torque (kernel density estimate), compare it with the distribution recorded when the joint was new using the Kullback-Leibler distance, weight by joint speed, and match joint temperature between runs. "A difference in the distributions of torque measurements is a robust fault indicator that makes use of the repetitive behavior of the system." — [US 10,539,499](https://patents.google.com/patent/US10539499)
- Bittencourt's PhD thesis, *Modeling and Diagnosis of Friction and Wear in Industrial Robots* (Linköping, 2014), abstract: "the achieved estimates allow for a clear distinction of the wear effects even in the presence of large variations to friction associated to other variables, such as temperature and load." [Abstract opened, thesis not] — [avhandlingar.se](https://www.avhandlingar.se/avhandling/d6763c33d8/)

**A long wear test on a real robot: Moore & Sawyer (Univ. of Sheffield), "Equipment health monitoring for industrial robotic arms", IEEE CASE 2024** [Opened] — [White Rose repository](https://eprints.whiterose.ac.uk/213611/1/Equipment%20Health%20Monitoring%20for%20Industrial%20Robotic%20Arms.pdf), DOI 10.1109/CASE59546.2024.10711629
- KUKA KR16 L6. Joint 3 was cycled through 284° at 100% speed and acceleration, 24/7, for **28 weeks**. A fixed "fingerprint" routine (10%, 50%, 100% speed) ran every 1,000 repetitions. Sensors: tri-axial accelerometers, a current clamp on one motor phase, stick-on temperature sensors.
- "Once 12 weeks had passed, no noticeable change in the performance of the robot had been identified." The robot "did not suffer a catastrophic failure"; faults had to be forced by draining oil and controlled crashes.
- Temperature confounding: "Several features showed sensitivity to operating temperature", so fingerprints with a mean joint-3 temperature below 39.5 °C were **discarded**. Steady running was 60-70 °C.
- Sensor drift: one accelerometer showed "a significant step-change" at about 4,200 h with no known cause and no performance change. All its features were dropped.
- Results: classifiers "close to 100%"; an LSTM autoencoder trained on normal data reached 98.52% for data after the oil leak; elapsed time predicted with an RMSE of 30.74 h. Of the nine features they selected, eight are vibration and one is motor current.

### Inferences
- The Sheffield scores share the CWRU weakness: one robot, one joint, one event sequence, five-fold cross-validation and a 10% hold-out drawn from the same run. With one time-ordered history, "after the oil leak" and "later in time" are nearly the same label. The paper shows detection on that robot, not transfer to another.
- For a daily robot check, these sources support: a fixed motion, several speeds in both directions, the bidirectional torque difference, a logged temperature with a stated acceptance band, a baseline per robot and per joint, and a reset of the baseline after gearbox, grease or payload changes. With a ~3 h thermal time constant, a cold Monday start and a warm Friday run are not comparable.
- Low- and high-speed friction moving in *opposite* directions suggests temperature. That is a usable sanity test before calling wear.

### Gaps
- IRB 6620 results cover one joint of one robot type. The authors say M* still needs validating on other joints and robots.
- I found no openable primary source with figures for strain-wave (harmonic) gear wear, and none giving a validated false-alarm rate for robot-joint monitoring in a factory. Bittencourt & Axelsson (IEEE/ASME Trans. Mechatronics, 2014), with the explicit wear estimator, was not opened.

## 4. False alarms

### Takeaway
Fleet evidence shows that a fault indicator that works on a test stand can be unusable in service. Low prevalence makes this worse: even a good detector yields mostly false alarms when faults are rare.

### Cited Findings
- Antolick, Branning, Wade & Dempsey, "Evaluation of Gear Condition Indicator Performance on Rotorcraft Fleet" (US Army / NASA; more than five years of data, about 1,000 helicopters): "No variant of FM4 consistently diagnoses gear faults on Army aircraft." FM4 was then a primary gear indicator. "FPs erode confidence in the DSC and increase maintenance time and costs." (FP = false positive; DSC = the on-board recorder.) [Opened] — [NASA NTRS 20100023278](https://ntrs.nasa.gov/api/citations/20100023278/downloads/20100023278.pdf)
  - On 96 known false-positive instances from 8 helicopters, the FM4 variants repeated 94, 96, 66 and 94 of them (98%, 100%, 69%, 98%). **These are not population false-alarm rates**; the sample contained only known false positives.
  - The alternative Sideband Index "performed very well with a true positive rate of 93%". The choice of indicator mattered.
- Baseline practicalities from the same paper: FM4* needs 30 earlier recordings, "This poses problems for use in a maintenance environment where components are continuously being changed", and "the on-board system does not know when a gearbox is replaced." — [NASA NTRS 20100023278](https://ntrs.nasa.gov/api/citations/20100023278/downloads/20100023278.pdf)
- Offshore wind: May & McMillan (ESREL 2013) report from Wiggelinkhuizen et al. (2008): "At a 60% CM fault detection rate, when the false alarm rate was increased from 10% to 50%, the reduction of repair costs changed from 13% to 10%." Monitoring still paid. [Opened; the figure is second-hand] — [Strathclyde](https://strathprints.strath.ac.uk/45782/7/May_McMillan_ESREL_2013_Condition_based_maintenance_for_offshore_wind_turbines.pdf)

### Inferences
- **Base-rate example with a sourced operating point:** Rosa et al.'s CWRU model at 90% detection has a 15% false-positive rate for inner-race faults ([arXiv:2407.14625](https://arxiv.org/pdf/2407.14625)). *Assume* 1 bearing in 100 truly has that fault. In 1,000 bearings: 9 true alarms, 148.5 false ones, so about 1 alarm in 17 is real (5.7%). The 1% prevalence is an illustrative assumption, not a sourced figure.
- Cure: require persistence over several runs, or agreement between two independent signals. Repeated alarms help only if the errors are independent; a warm joint will fool every run that day.

### Gaps
- I found no measured alarm-fatigue rate for factory condition monitoring. Do not borrow hospital figures.

## 5. Counter-arguments: when is monitoring, or a learned baseline, not worth it?

### Takeaway
Skip or simplify monitoring when failure is cheap, sudden or unmeasurable, or when no stable baseline exists. A physics-based check or fixed limit beats a learned baseline when you have few machines, frequent part changes and no fault examples.

### Cited Findings
- **For fixed or physics checks:** the envelope check in section 2 finds most CWRU race faults with no training, while a CNN trained on a single group averages about 63-64% AUROC on unseen bearings — [arXiv:2509.22267](https://arxiv.org/pdf/2509.22267). This is an uneven comparison (different tasks and metrics), so use it as motivation only.
- **Simple models can win:** on **CWRU** under a leak-free split with varied training bearings, a random forest on hand-made time and envelope features (macro AUROC 85.06% ± 8.92) beat the best deep model (74.51% ± 9.43, envelope input; 63.22% ± 10.24 on the raw time signal). On Paderborn (deep 79.56%, random forest 69.76%) and Ottawa (deep 93.12%, random forest 85.58%) the reverse held. — [arXiv:2509.22267, Tables 8-10](https://arxiv.org/pdf/2509.22267)
- **For baselines over fixed limits on robots:** normal friction varies so much with temperature and load that a single speed-only model had six times the average error — [Bittencourt et al.](https://typeset.io/pdf/an-extended-friction-model-to-capture-load-and-temperature-f0qbij6zax.pdf). A fixed torque limit wide enough to avoid false alarms would hide early wear.
- **Against learned baselines:** they start empty after every part swap, and need the system to know the part was swapped — [NASA NTRS 20100023278](https://ntrs.nasa.gov/api/citations/20100023278/downloads/20100023278.pdf)
- **ISO position:** ISO 13373-1:2002 "provides general guidelines for the measurement and data collection functions of machinery vibration for condition monitoring", and its listed topics include machine operating conditions. [Scope opened] — [BSI Knowledge](https://knowledge.bsigroup.com/products/condition-monitoring-and-diagnostics-of-machines-vibration-condition-monitoring-general-procedures). ISO 20816-1's public abstract, seen only in a search result, says its criteria "are presented in terms of both vibration magnitude and change in vibration". ISO thus uses both limit and change, not one or the other. **ISO pages themselves not opened.**
- **Age and failure (brief, deprioritised):** NASA's RCM Guide (Sept 2008), Fig. 4-5, gives for the 1968 United Airlines data: 4% bathtub, 2% clear wear-out, 5% gradual rise, 7% low-then-constant, 14% constant, 68% infant mortality then flat. The Broberg (1973) and US Navy (1982) studies are alongside; the Navy infant-mortality share is only 29% and its wear-out share 17%. "In these three studies, random failures are between 77 and 92 percent of the total failures and age-related failure characteristics for the remaining 8 to 23 percent." [Opened] — [NASA RCM Guide](https://www.nasa.gov/wp-content/uploads/2023/06/nasa-rcmguide.pdf)
  - Caveats: the percentages count *equipment types* by curve shape ("percentage of equipment conforming to each"), not failures, even though NASA's own summary sentence says "failures". NASA notes simple items (tires, brake pads) do wear out with age. NASA's curve letters differ from Nowlan & Heap's, so describe the shapes instead of using letters.

### Inferences
- Robot reducers are mechanical items under cyclic load. Aircraft-system statistics from 1968 should not be used to claim that robot gearboxes fail at random.

### Gaps
- **The original Nowlan & Heap report (1978, AD-A066579) was not opened**; DTIC refused the download. Cite NASA's guide for the percentages.
- ISO 20816, 10816 and 13374 texts and previews were not opened. The common claim that a change of 25% of the zone B/C boundary is "significant" is **unverified**; do not publish it.
- I found no primary source that quantifies the break-even point for monitoring industrial robots.

## 6. Do-not-publish list
- "1-2% slip" and "25% of zone B/C": not verified.
- "40% accuracy drop on CWRU": wrong dataset (McMaster and Paderborn).
- "69% false-positive rate across the Army fleet": misreads a sample made only of known false positives.
- Any file-by-file verdict credited to Smith & Randall 2015: paper not opened.
- [Own check] results are mine, unreviewed, from one simple script. Re-run them before publication.
