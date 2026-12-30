# Evaluating learned robot policies on real hardware: methods, formulas, measured results

*Compiled 30 Dec 2026. Unless marked otherwise, every figure was read in the paper's own PDF (arXiv). "Preprint" = arXiv only as far as checked; venue status was not independently verified. Lines marked **[our calculation]** are arithmetic done for these notes, not a published result. Formulas are re-typeset from PDF text: check against the PDF before typesetting for publication.*

## 1. How many trials do papers run, and what do critics say?

### Takeaway
Headline papers typically report about 10-20 trials per task per policy. At that size, only very large differences can be resolved; a 5-10 point gap needs hundreds of trials per policy.

### Cited Findings
**Trials per task in known papers**
- pi0 (Black et al., Physical Intelligence, 31 Oct 2024, v4 Jan 2026): "averaged over 10 episodes per task and method", using a partial-credit score. — [pi0](https://arxiv.org/pdf/2410.24164)
- pi0.5 (22 Apr 2025): "10 trials per policy and task" for ablations. It does report t-tests, and says one ablation difference "is not statistically significant in this experiment". — [pi0.5](https://arxiv.org/pdf/2504.16054)
- OpenVLA (Kim et al., 13 Jun 2024): "170 rollouts (17 tasks with 10 trials each) for BridgeData V2 experiments and 60 rollouts (12 tasks with 5 trials each) for Google robot experiments", run A/B, with standard errors. — [OpenVLA](https://arxiv.org/pdf/2406.09246)
- RT-1: ~3,000 real trials overall (Dec 2022); RT-2: "about 6,000 evaluation trajectories" overall (Jul 2023). Large totals, spread over many tasks. — [RT-1](https://arxiv.org/pdf/2212.06817), [RT-2](https://arxiv.org/pdf/2307.15818)
- Gemini Robotics (25 Mar 2025): "20 trials per task for each model" for the long-horizon tasks, except 12 for the spelling game. — [Gemini Robotics](https://arxiv.org/pdf/2503.20020)
- TRI's Large Behavior Models (LBM) study (TRI LBM Team, 7 Jul 2025), the rigorous outlier: 50 real rollouts per task per policy per condition, 200 in simulation; 1,800 blind A/B real rollouts and over 47,000 simulated. — [LBM](https://arxiv.org/pdf/2507.05331)
- PhAIL methodology paper (Arkhangelskiy, 28 May 2026) surveyed 13 real-robot papers from 2023-2025: "modal per-condition N is 10–20 and none of the 13 standard-practice papers report confidence intervals or paired tests". **Conflict:** pi0.5 states it uses two-sided t-tests, and OpenVLA reports standard errors, so do not repeat "no statistics at all" as fact. — [PhAIL v1](https://arxiv.org/pdf/2605.29710), [pi0.5](https://arxiv.org/pdf/2504.16054)

**Critics, verbatim**
- Kress-Gazit et al. (TRI/Cornell, 14 Sep 2024): "it is common for papers to report this number with little to no information regarding the number of runs, the initial conditions, and the success criteria, little to no narrative description of the behaviors and failures observed, and little to no statistical analysis of the findings." — [Robot Learning as an Empirical Science](https://arxiv.org/pdf/2409.09491)
- TRI LBM Team: "Due to the size of current effects and the magnitude of experimental noise, there is significant risk that many robotics papers are measuring statistical noise due to insufficient statistical power." — [LBM](https://arxiv.org/pdf/2507.05331)
- Gemini Robotics appendix: real evaluation "can be noisy, because conducting experiments on robots is subject to constantly changing environments and deteriorating hardware"; policies are run back-to-back in random order to reduce bias from "network latency, wear-and-tear of motors, lighting changes, etc." — [Gemini Robotics](https://arxiv.org/pdf/2503.20020)
- 1X (Jack Monas and Eric Jang, 17 Sep 2024): "If you train a robot to perform 1000 unique tasks, it is very hard to know whether a new model has made the robot better at all 1000 tasks, compared to a prior model. Even the same model weights can experience a rapid degradation in performance in a matter of days due to subtle changes in the environment background or ambient lighting." Company blog; it shows a T-shirt-folding model degrading over 50 days but gives no table. — [1X World Model](https://www.1x.tech/discover/1x-world-model)

### Inferences
- **[our calculation]** Two-sided 95% Clopper-Pearson intervals: 8/10 gives 44.4%-97.5%; 9/10 gives 55.5%-99.7%; 40/50 gives 66.3%-90.0%.
- **[our calculation]** Zero-failure rule, n = ln(0.05)/ln(p): showing at least 95% success with 95% confidence needs 59 straight successes; 99% needs 299; 99.9% needs 2,995.

### Gaps
- No verified count of trials per task for pi0.6/0.7 or GR00T N1.7.

## 2. Method: statistically comparing two policies

### Takeaway
Sequential tests (STEP, N-SCORE) let you check after every trial and stop early without inflating false positives. They save trials on easy comparisons but cannot remove the cost of close ones: for a 59% vs 68% gap, even an idealised oracle has only 32% power at 100 trials.

### Cited Findings
**2a. STEP: sequential binary test** (Snyder et al., TRI/Princeton, 14 Mar 2025, v4 Jun 2025) — [arXiv 2503.10966](https://arxiv.org/pdf/2503.10966)
- Setup: H0: p1 <= p0; H1: p1 > p0. Error alpha is controlled over the worst-case point of the composite null, on the line p0 = p1 = p. The evaluator fixes alpha* and Nmax in advance; the accept/reject/continue regions are found by numerical optimisation.
- Re-running a batch test such as Barnard's after each trial breaks error control: "naively utilizing a batch method in sequence leads to violation of Type-1 Error control (Barnard)."
- Claimed saving: up to 32% fewer trials than state-of-the-art sequential baselines; over 160 simulation rollouts saved in the multi-task case.
- Table I. N = trials available per policy; "stop" = STEP's stopping time:

| Task | alpha* | N | p0 | p1 | STEP stops | Oracle SPRT |
|---|---|---|---|---|---|---|
| FoldRedTowel (hardware; Nmax 50 / 200 / 500) | 0.05 | 50 | 0.56 | 0.92 | 19 / 21 / 23 | 17 |
| CleanUpSpill, in- vs out-of-distribution (hardware; Nmax 50 / 200 / 500) | 0.05 | 50 | 0.28 | 0.80 | 8 / 9 / 13 | 7 |
| CarrotOnPlate, distractor shift (hardware) | 0.05 | 100 | 0.59 | 0.68 | no decision | no decision |
| CarrotOnPlate, Octo vs OpenVLA (hardware) | 0.05 | 100 | 0.68 | 0.76 | no decision | no decision |
| SpoonOnTowel (sim) | 0.01 | 500 | 0.084 | 0.386 | 36 | 26 |
| EggplantInBasket (sim) | 0.01 | 500 | 0.400 | 0.564 | 131 | 128 |
| StackCube (sim) | 0.01 | 500 | 0.000 | 0.030 | 225 | 135 |

- Table II, power of the oracle test for true rates (0.59, 0.68) at Nmax 100/200/300/400/500: 0.324 / 0.513 / 0.676 / 0.762 / 0.823. "at 200 trials per policy, there is only about a 50% chance of observing a sequence leading to rejection of the null; even for the oracle, 500 trials are required before this approximate probability reaches 80%."
- "This number is an order of magnitude larger than the current norms, reflecting fundamental yet often overlooked challenges in trustworthy policy comparison."
- The apparent leader can change mid-test: "the relative performance consistently fluctuates and even sometimes flips" (CarrotOnPlate, Fig. 10).

**2b. N-SCORE: sequential test for partial credit and continuous scores** (Snyder, Badithela, Matni, Pappas et al., 13 Mar 2026) — [arXiv 2603.13616](https://arxiv.org/pdf/2603.13616)
- Evidence process, for scores r in [0,1]: X_n = X_0 * prod_{i=1..n} [1 + xi_i (r1,i - r0,i)], with X_0 = 1 and xi_i in [0,1] chosen only from past data. Under the null this is a nonnegative supermartingale, so Ville's inequality gives P(exists n: X_n >= 1/alpha) <= alpha. Reject when X_n >= 1/alpha, at any time.
- Results: "up to 70% reduction in evaluation burden compared to standard batch methods and up to 50% reduction compared to state-of-the-art sequential procedures designed for binary outcomes". On hardware specifically, partial credit saved about 45% versus the 50-per-task batch and 24%-30% versus STEP-type binary tests. The 70% figure is simulation.

**2c. Confidence bound for a single policy** (Vincent et al., Stanford/TRI, 8 May 2024) — [arXiv 2405.05439](https://arxiv.org/pdf/2405.05439)
- Clopper-Pearson lower bound (textbook form): p_L = BetaInv(alpha; k, n-k+1). The paper uses a tighter, *randomised* uniformly-most-accurate bound: t = successes + Uniform(0,1); solve F_p(t) = 1 - alpha, where F_p(t) = Bin(floor(t)-1; n, p) + (t - floor(t)) * bin(floor(t); n, p). It guarantees P[p_L <= p] >= 1 - alpha.
- Hardware example, 50 rollouts each at 95%: 4/50 gives p_L = 0.035; 38/50 gives p_L = 0.641. **[our calculation]** plain Clopper-Pearson gives 0.028 and 0.640, so the gain is small here.
- For continuous rewards it bounds the whole distribution with a tightened DKW-type bound, useful for tails.

**2d. What the LBM study actually did (good template)** — [LBM](https://arxiv.org/pdf/2507.05331)
- All k(k-1)/2 pairwise tests, Bonferroni-corrected to a global 95% level; sequential test for binary success; Compact Letter Display ("Two policies that do not share the same letter are separated with 95% confidence").
- Violin plots show the Bayesian posterior of the mean: uniform prior for success rate, uniform Dirichlet prior for graded task completion.
- Matched scenes: a live camera feed is overlaid on a stored image of the target initial condition, so policies start from the same scene; blind A/B.
- Stated limit: intervals cover rollout randomness for one checkpoint, and "do not capture the randomness from the training process".
- A normalisation bug was found after the evaluations; the authors re-ran only a smaller simulated check. They also say normalisation choices often dominate "architectural or algorithmic changes".

**2e. Bayesian worked example** (Kress-Gazit et al.): 15/18 (83.3%) vs 11/17 (64.7%) still leaves an estimated 0.11 probability that B is better than A. — [arXiv 2409.09491](https://arxiv.org/pdf/2409.09491)

**2f. Sample sizes stated by others**
- PhAIL v1: a +/-5 point Wilson interval on one policy "needs N ≈380"; detecting a 5-point paired difference (McNemar, 80% power, alpha = 0.05, Connor's formula) "needs 600–1500 paired rollouts". Its alternative compares the full time-to-success distribution F(t) = P(T <= t), with hard failures as T = infinity, by Kolmogorov-Smirnov: it resolved two of three close pairs at N <= 30 per cell; the closest stayed unresolved. — [arXiv 2605.29710](https://arxiv.org/pdf/2605.29710)
- REPEAT (Hechtl et al., 18 Dec 2026): separating 90% from 95% success takes "n ≈ 432 episodes per policy, or 864 rollouts in total" (alpha 0.05, power 80%). **[our calculation]** reproduces 432 with n = (z_{a/2}+z_b)^2 [p1(1-p1)+p2(1-p2)]/(p1-p2)^2; the same formula gives 290 for 70% vs 80% and 78 for 60% vs 80%. — [arXiv 2612.30665](https://arxiv.org/pdf/2612.30665)
- REPEAT also notes compounding: P_task = p^k, so 20 steps at 99% each is 0.99^20, about 82%.

**2g. Combining a few real trials with many simulated ones without inheriting simulator bias: SureSim** (Badithela et al., 5 Oct 2025) — [arXiv 2510.04354](https://arxiv.org/pdf/2510.04354)
- Two-stage prediction-powered estimator: mu_PPI = (1/n) sum_{i=1..n} [Y_i - f(X~_i)] + (1/N) sum_{j=1..N} f(X~_j). Y = real score, f = simulated score of the paired scene. The first term (the "rectifier") removes simulator bias; the estimate is unbiased, and finite-sample intervals come from the Waudby-Smith-Ramdas method.
- Result: saves "over 20 − 25% of hardware evaluation effort". With low sim-real correlation the benefit fades; the rectifier's variance sets a floor that extra simulation cannot beat.

**2h. Ranking through many small paired comparisons**
- RoboArena (Atreya et al., 22 Jun 2025): 612 double-blind pairwise comparisons, 7 policies, 7 universities; oracle built from 4,284 rollouts. A conventional 17-task, 44-episode evaluation correlated with the oracle at r = 0.69 in the figure, against up to 0.98 for RoboArena rankings; about 100 comparisons gave high-quality rankings. (Bar values read from figure text; check Fig. 6 before quoting.) — [arXiv 2506.18123](https://arxiv.org/pdf/2506.18123)
- AutoEval (Zhou et al., 31 Mar 2025): autonomous real-robot evaluation, >99% less human time, average Pearson 0.942 and MMRV 0.015 against human-run results. — [arXiv 2503.24278](https://arxiv.org/pdf/2503.24278)

### Inferences
- A defensible protocol: matched initial scenes, blind randomised order, graded scoring, a sequential test with alpha and Nmax fixed beforehand, and an explicit "no decision" outcome.

### Gaps
- No primary study found measuring between-lab variance with enough repeats to give a formal variance estimate.

## 3. Method: adaptive failure search, and correcting its bias

### Takeaway
Searching for failures deliberately over-samples bad scenarios, so the raw failure fraction is not a failure rate. Importance sampling fixes this by weighting each scenario by p(x)/q(x). Many robot red-teaming papers find failures but report no bias-corrected deployment failure rate.

### Cited Findings
**3a. Three different tasks** (Corso, Moss, Koren, Lee, Kochenderfer, survey, 6 May 2020) — [arXiv 2005.02979](https://arxiv.org/pdf/2005.02979)
- The survey separates falsification (find any failure), most-likely failure, and failure-probability estimation.
- Importance-sampling estimator: P_fail = (1/N) sum_i [p(x_i)/q(x_i)] 1{c(x_i) < eps}, x_i ~ q. It is unbiased provided q(x) > 0 wherever p(x)1{failure} > 0. Variance: (1/N) E_q[(p(x)1{c(x)<eps} - q(x)P_fail)^2 / q(x)] in the survey's notation (eq. 13; PDF layout is garbled, verify). Zero-variance ideal: q*(x) = p(x)1{c(x)<eps}/P_fail, unreachable because P_fail is the unknown.

**3b. Adaptive Stress Testing (AST)** (Lee et al., 6 Nov 2018) — [arXiv 1811.02188](https://arxiv.org/pdf/1811.02188)
- Reinforcement learning chooses disturbances. Reward (eq. 7): R_E if the run ends in a failure event; -d (miss distance) if it ends without one; log(rho), the transition log-likelihood, at every other step. Maximising the sum finds the *most likely* failure path, not a failure rate.
- Tested on ACAS X aircraft collision avoidance. In three-aircraft encounters it found near mid-air collisions in 25 of 100 encounters searched ("a find rate of 25%"). That is a search yield, not an operational risk.
- Differential AST (DAST) searches for scenarios where the new system fails and the baseline does not, explicitly for "regression testing". Directly transferable to comparing an old and new robot policy (our inference; the paper is on aircraft).

**3c. Cross-entropy method with importance sampling** (O'Kelly, Sinha, Namkoong et al., 31 Oct 2018) — [arXiv 1811.00145](https://arxiv.org/pdf/1811.00145)
- Target: p_gamma = P_0(f(X) <= gamma). Naive Monte Carlo needs N on the order of 1/(p_gamma * eps^2) for relative accuracy eps.
- Learn P_theta by minimising KL divergence to the failure-conditioned distribution, then estimate p_hat = (1/N) sum_i [p_0(X_i)/p_theta(X_i)] 1{f(X_i) <= gamma}, X_i ~ P_theta.
- Result: "2-20 times as many rare events as naive Monte Carlo". At gamma = 0.14: naive with 1.3 million runs (12.4 +/- 3.1)e-6; cross-entropy with 100k runs (19.8 +/- 8.88)e-6; naive with 100k (20 +/- 14.1)e-6.
- Limits: importance weights are numerically unstable in high dimensions, so they restrict the search space and compute in log scale. At less rare thresholds (gamma 0.19-0.20) its standard error is no better than naive sampling at the same budget.

**3d. Neural bridge sampling** (Sinha, O'Kelly, Tedrake, Duchi, 24 Aug 2020) — [arXiv 2008.10581](https://arxiv.org/pdf/2008.10581)
- Moves through intermediate distributions P_0...P_K from nominal to failure and multiplies estimated ratios of normalising constants, avoiding one extreme weight. Relative error E[(p_hat/p - 1)^2] is asymptotically <= 2KD/N under a stated overlap condition.
- Table 1 relative mean-square error, Monte Carlo vs neural bridge: Rocket1 1.1039 vs 0.0102 (true rate 2.3e-5); AttentionAgentRacer 1.0866 vs 0.2285; WorldModelRacer 0.9508 vs 0.1218. All simulation.

**3e. Active testing on a real manipulator** (Liao, Cui, Desingh, Deshwal, 16 Jul 2026) — [arXiv 2607.14439](https://arxiv.org/pdf/2607.14439)
- Fit a probabilistic surrogate over object pose, camera viewpoint and table height; pick the next trial by expected information gain (BALD). Best combination: deep ensemble + BALD.
- 2,331 real evaluations over 3 tasks; "typically saves the evaluator at least 20-40% of trials compared to typical random testing" at a 100-trial budget.
- Bias handling: compares the surrogate's *predicted performance over the whole design space* with exhaustive ground truth, not the raw success rate on chosen trials. This is model-based correction, not an unbiased estimator.

**3f. Red-teaming manipulation policies**
- Embodied Red Teaming (Karnik et al., 27 Nov 2024; simulation): 3D-Diffuser fell from about 90% to 53% on CALVIN and 79% to 3% on RLBench under generated instructions. Text and figure differ slightly on the CALVIN baseline (90%, 92%, 92.9%). — [arXiv 2411.18676](https://arxiv.org/pdf/2411.18676)
- Q-DIG (Srikanth et al., 12 Mar 2026): quality-diversity search over wording. Real robot, "push the coke can": original prompt 9/10; found prompts 0/10, 8/10, 5/10, 10/10. After fine-tuning on found prompts, an unseen prompt went 0/10 to 7/10 and another 8/10 to 9/10. Ten trials each. — [arXiv 2603.12510](https://arxiv.org/pdf/2603.12510)
- Predictive red teaming, RoboART (Majumdar et al., Google DeepMind, 10 Feb 2025): edits camera images generatively, then predicts degradation with an anomaly detector. 500+ hardware trials, 12 conditions; Spearman 0.8 and 0.7, mean error 0.10 and 0.19 for two policies, which the authors call "roughly in the range of noise when estimating success rates from ∼ 20 trials". Retraining on predicted-bad conditions gave 2-7x in those conditions. — [arXiv 2502.06575](https://arxiv.org/pdf/2502.06575)
- RoboMD (Sagar et al., first posted 3 Dec 2024): deep RL over a vision-language embedding finds "up to 23% more unique vulnerabilities" than vision-language baselines. Abstract-level check only. — [arXiv 2412.02818](https://arxiv.org/abs/2412.02818)
- ROBOGATE (single author, 23 Mar 2026; simulation): Latin hypercube sampling, then boundary-focused sampling in the 30-70% success zone; failure-model AUC 0.754 to 0.780. One GR00T N1.6 checkpoint scored 97.65% in LIBERO/MuJoCo and 0% on its 68 Isaac Sim scenarios. Treat cautiously: every tested learned model scored 0%, which may reflect setup mismatch as much as policy weakness. — [arXiv 2603.22126](https://arxiv.org/pdf/2603.22126)

### Inferences
- Report two separate numbers: failures found per test (search efficiency) and weighted failure rate under a stated scenario distribution p(x). Without a credible p(x), no search method yields a real failure rate.
- An importance-sampling estimate can miss an entire failure mode if q never visits it. Mixing in nominal samples (q = (1-e)q + e*p) keeps coverage and bounds weights at 1/e **[our derivation]**; the survey cites combining importance sampling with basic Monte Carlo for the same purpose.

### Gaps
- "RoboFail" as a named method was not verified; RoboMD is the closest paper opened. No paper found that applies unbiased rare-event estimation to a learned manipulation policy on physical hardware.

## 4. Do hardware, calibration, latency or embodiment changes alter policy success?

### Takeaway
Yes for calibration, camera shift, gripper swaps and injected joint faults, with large measured drops. For natural wear on real robots, the one direct comparison found shows almost no difference between a new arm and a one-year-old arm.

### Cited Findings
**4a. Natural wear on real arms (cuts both ways)** (Lee et al., 29 Sep 2026) — [arXiv 2609.37334](https://arxiv.org/pdf/2609.37334)
- Two AgileX Piper arms, one new (A), one used for a year (B); 4 tasks, 25 episodes per task. Base policies were fine-tuned on demonstrations collected on each arm.
- Average success, new vs one-year arm: pi0.5 43% vs 43%; pi0 40% vs 38%. **[our calculation]** 40/100 vs 38/100 is far from significant (Barnard p ~ 0.84).
- "Even the new arm exhibits command-execution mismatch, with a mean normalized residual of 32.9%, compared with 35.0% on the older arm."
- Compensating online for that mismatch raised averages to 76% / 72% (A) and 74% / 71% (B). So execution error matters a lot, but age added little here. n = 2 arms; no controlled wear history.

**4b. Simulated friction, backlash and compliance** (same paper, RoboStress, 20 episodes per LIBERO task)

| Scenario, base policy success | pi0.5 | pi0 |
|---|---|---|
| Clean | 97.0 | 91.1 |
| Heavy payload | 44.1 | 42.3 |
| Thermal drift, friction (Stribeck) | 54.1 | 46.1 |
| Thermal drift, backlash | 83.4 | 75.5 |
| Aged transmission (backlash x15, Stribeck friction x2 on every joint) | 33.2 | 26.8 |
| Aged joints, uniform (adds compliance) | 29.5 | 23.0 |
| Aged elbow only | 55.6 | 43.9 |

- The multipliers are stress settings, not measured wear rates.

**4c. Injected faults on real bimanual robots** (Zhang et al., Self-Adaptive VLA, 24 Sep 2026; 4 tasks, 20 runs each) — [arXiv 2609.30092](https://arxiv.org/pdf/2609.30092)
- Base policy average success: nominal 88.8%; actuation bias 7.5%; joint encoder offset 5.0%. With self-adaptation: 72.5% and 75.0% (up to 6 trials allowed per run). The paper says a mis-zeroed encoder is "often caused by hardware wear and tear". Faults were deliberately injected.
- **Moving to other workstations without calibration** (Assemble Ring, dexterous hands): "base policy performance drops from 95% to 70% and 10% when deployed to two new workstations", with "no robot hardware calibration to mimic real deployment-time hardware shifts". Adaptation brought them to 90% and 50%. One task; the per-station trial count was not confirmed (the paper's general protocol is 20 episodes). This is the most direct station-to-station measurement found; camera and mounting differences are not separated from arm differences.

**4d. Camera, lighting and calibration on real arms: VLA-REPLICA** (Huang et al., 20 May 2026, v2 3 Dec 2026) — [arXiv 2605.20774](https://arxiv.org/pdf/2605.20774)

| pi0.5, 3 runs x 5 scenes | Control | Box lighting off | Wrist camera moved 2 cm |
|---|---|---|---|
| Fold towel | 1.00 | 0.73 | 0.40 |
| Blocks into box | 0.47 | 0.13 | 0.00 |
| Press button N times | 0.27 | 0.07 | 0.07 |

- Angular noise of sigma = 5 degrees on arm calibration: the arm "failed to align its end effector" and completed no tasks. Qualitative only, as the authors state.
- **Counter-evidence, a different unit of the same robot:** a second rig, separate SO-101 arm, new location, built by a novice, calibrated to match. Original vs reproduced in-distribution averages: ACT 0.21/0.22, SmolVLA 0.29/0.28, pi0 0.32/0.32, pi0.5 0.53/0.54. With careful calibration, unit-to-unit change nearly vanished in the average. Single tasks moved more, at only 5 rollouts each.

**4e. Stable over two months: AutoEval** — [arXiv 2503.24278](https://arxiv.org/pdf/2503.24278)
- After roughly 200 hours of operation over two months, OpenVLA scored 39/50 then 40/50 (open drawer), 48/50 then 46/50 (close drawer), 4/50 then 1/50 (eggplant); Open-pi0 30 to 29, 45 to 46, 9 to 7. The authors credit joint-effort limits. The robot also needed 20-minute cooling pauses every 6 hours.

**4f. Hardware-setup changes in simulation: LIBERO-RIG** (Cui et al., 13 Oct 2026) — [arXiv 2610.18843](https://arxiv.org/pdf/2610.18843)
- Eleven hardware axes, nine models, 500 episodes per condition. Pooled success 0.932 nominal, then 0.914, 0.845, 0.767, 0.591, 0.509 at severities 1-5. Remounting the scene camera "cuts success nearly in half" at severity 3. A 2 cm error injected in the controller's own state estimate cut one tested case from 0.960 to 0.470.
- "training on visual perturbations does not mitigate faults that leave camera images unchanged". An absolute-pose action interface was nearly unaffected by calibration faults (0.968 vs 0.976).
- Statistical lesson: treating 168,000 episodes as independent gives 0.765-0.769; treating the task as the unit gives 0.742-0.789, "about twelve times wider".
- Authors' limit: simulation only, one embodiment, and severity levels are not claimed to "represent measured real-world drift".

**4g. Gripper and arm change** (Hwang, Seo, Won, 30 Nov 2026; LIBERO simulation) — [arXiv 2611.41730](https://arxiv.org/pdf/2611.41730)
- Successes out of 120 (X-VLA / pi0.5 / OpenVLA / GR00T N1.7 / tau0): Panda gripper 116/108/96/113/116; OnRobot 2FG7 3/11/3/14/15; Robotiq Hand-E 0/3/1/20/4; UR5e arm with the original gripper 106/88/37/99/98; base frame rotated 15 degrees 114/25/18/55/74.
- Six probe motions fit a linear response M; sending C*a_t with C = M^-1 M_0 restored the 15-degree case to 110/87/113/114 for the four relative-action policies.
- "Two undocumented OpenVLA evaluation settings together changed success by 20 percentage points."

**4h. Real camera and gripper upgrade** (Wang et al., 28 Jul 2026): on a wheeled humanoid whose camera and gripper changed between generations, old data was useless until the new setup had some competence (10.0% to 10.0%), then helped strongly (23.3% to 86.7%, flower insertion). Abstract-level check. — [arXiv 2607.25593](https://arxiv.org/abs/2607.25593)

**4i. Latency** (Black, Galliker, Levine, Physical Intelligence, 9 Jun 2025) — [arXiv 2506.07339](https://arxiv.org/pdf/2506.07339)
- pi0.5 on 6 real bimanual tasks with +0, +100 and +200 ms injected delay. Throughput of standard synchronous inference "degrades linearly"; temporal ensembling variants oscillated until the robot's protective stop triggered; real-time chunking showed "no degradation". The measure is throughput (speed and success combined), not success alone.

**4j. History:** Levine et al. (7 Mar 2016) used 6-14 nominally identical arms: "each unit experienced different wear and tear over the course of data collection", giving differently shaped gripper fingers, and closed-loop visual servoing compensated. Variation in training hardware can be a robustness *asset*. — [arXiv 1603.02199](https://arxiv.org/pdf/1603.02199)

**4k. Appearance only:** SIMPLER wrapped a real arm in gift paper. "Pick Coke Can" success fell 0.293 to 0.000 (Octo-Base) and 0.760 to 0.520 (RT-1-X). — [arXiv 2405.05941](https://arxiv.org/pdf/2405.05941)

### Inferences
- Best-supported claim: small *uncalibrated* changes can break policies, and careful calibration can largely restore them. Pair 4c (95% to 70% and 10%, uncalibrated stations) with 4d (0.53 vs 0.54, calibrated replica): different robots and tasks, so suggestive, not a controlled comparison. Do not claim that ordinary wear has been shown to degrade learned policies.

### Gaps
- No controlled longitudinal study found that logs measured backlash or friction growth on a real robot against policy success.

## 5. Do newer or larger models improve some tasks and worsen others?

### Takeaway
Yes, rankings flip by task, robot and condition, though average performance generally favours larger pretrained models.

### Cited Findings
- LBM: the pretrained multitask model was statistically indistinguishable from single-task baselines on 5/8 real tasks and *worse* on 3/8. In nominal simulation it was better on 3/16 and worse on 4/16. After fine-tuning, LBMs did better overall, but one simulated task in each condition still got significantly worse (TurnCupUpsideDown fine-tuned: 0.335 success). Counterweight: fine-tuned LBMs matched from-scratch performance with 3-5x less data. — [LBM](https://arxiv.org/pdf/2507.05331)
- RoboColosseum (Nguyen et al., 2 Nov 2026): 5,699 pairwise comparisons, 124 sites, four embodiments. After identical fine-tuning, "GR00T N1.7 leads on SO-101 and pi0.5 leads on Franka and Bimanual-YAM"; rank agreement across embodiments was weak (Kendall W = 0.24). Abstract only. — [arXiv 2611.02497](https://arxiv.org/abs/2611.02497)
- VLA-REPLICA: pi0.5 leads in-distribution (0.53 +/- 0.05 vs MolmoAct2 0.39 +/- 0.06), MolmoAct2 leads out-of-distribution (0.47 +/- 0.05 vs 0.39 +/- 0.10). Authors warn the rounds "do not establish statistically significant differences". — [arXiv 2605.20774](https://arxiv.org/pdf/2605.20774)
- Taxonomy study (Gao et al., 3 Mar 2025; RA-L accepted Jan 2026; 885 real trials in main results): a larger language backbone (7B vs 0.5B) gave no significant gain on semantic axes (0.18 vs 0.35, p = 0.104). More robot data helped visual+behavioural axes (0.22 vs 0.48, p = 0.028) but not viewpoint changes. — [arXiv 2503.01238](https://arxiv.org/pdf/2503.01238)
- LIBERO-Plus (Fei et al., 15 Oct 2025; simulation): "performance dropping from 95% to below 30% under modest perturbations" of camera viewpoint and robot initial state. — [arXiv 2510.13626](https://arxiv.org/pdf/2510.13626)

### Gaps
- No vendor-published per-task regression table between consecutive releases of one model was found.

## 6. How well does simulation predict reality?

### Takeaway
Reported correlations are often 0.8-0.99, but usually over a handful of policies. They show coarse ranking ability, not accurate absolute success rates, and independent comparisons find much weaker agreement.

### Cited Findings
- Common metrics: Pearson r, and MMRV = (1/N) sum_i max_j |R_i - R_j| * 1[(S_i < S_j) != (R_i < R_j)], the worst real gap that the simulator mis-orders. — [SIMPLER](https://arxiv.org/pdf/2405.05941)

| System | Reported agreement | Important limit |
|---|---|---|
| [SIMPLER](https://arxiv.org/pdf/2405.05941) (May 2024) | average r = 0.924, Google Robot tasks (6 checkpoints) | AutoEval: "policy dependent and it cannot provide a reliable policy evaluation" ([source](https://arxiv.org/pdf/2503.24278)) |
| [PolaRiS](https://arxiv.org/pdf/2512.16881) (Dec 2025) | average r = 0.9; 0.98 against RoboArena | Needs simulation co-training; environments alone "do not reliably lead to high real-to-sim correlation out-of-the-box" |
| [Veo world simulator](https://arxiv.org/pdf/2512.10675) (Google DeepMind, Dec 2025) | r = 0.88, MMRV 0.03; 8 checkpoints, 1,600+ real trials | "absolute values of predicted success rates are lower than their real counterparts"; r = 0.56 for new objects |
| [Reconstruction study](https://arxiv.org/abs/2610.00731) (Sep 2026) | r = 0.90 carefully authored vs 0.51 default recipe | Ten task-policy pairs; abstract only |
| [PrototypeBench](https://arxiv.org/abs/2612.13404) (Dec 2026) | r = 0.81 | "fine-grained rank inversions, underscoring the necessity of physical testing"; abstract only |
| [Raiden](https://arxiv.org/pdf/2612.36361) (TRI, 22 Dec 2026) | mean per-task r = 0.82 in- and 0.86 out-of-distribution; 3,150 paired rollouts | Five policies. The introduction also cites r = 0.78 on held-out conditions |
| [RoboWorld](https://arxiv.org/pdf/2607.01060) (Jul 2026) | r = 0.989, rho = 0.970 vs RoboArena | Learned world model; authors note errors "can make generated rollouts unreliable" |

- Independent cross-check (Wang et al., 9 Jun 2026): five policies, one real setup. Average Pearson: REALM 0.785, VLA-Arena 0.725, SIMPLER 0.402. Only 5 real rollouts were used per setting, so this is noisy too. — [arXiv 2606.10366](https://arxiv.org/pdf/2606.10366)
- PhAIL second paper (10 Dec 2026): 3,800 physical trials on 289 tasks; "public simulator leaderboards correlate weakly with physical rankings (Kendall τ= 0.42-0.50)". Abstract only. — [arXiv 2612.16633](https://arxiv.org/abs/2612.16633)

### Inferences
- With five to eight policies spanning weak to strong, a high r is easy to reach. SIMPLER itself warns that r may "change drastically based on small real-world performance differences" when policies are close.

## 7. Strongest counter-argument: will better models or simulation make this testing unnecessary?

### Takeaway
The case is serious: world models already rank policies well, adaptive policies recover from hardware faults, and careful calibration makes rigs interchangeable. The evidence supports *less* physical testing, not none, because simulation methods are validated against real trials.

### Cited Findings
- For: r = 0.989 for RoboWorld against a 4,000-plus rollout real leaderboard; Veo-found unsafe behaviours were reproduced with real props; Raiden's twins ranked five policies in the real order with no simulation fine-tuning. — [RoboWorld](https://arxiv.org/pdf/2607.01060), [Veo](https://arxiv.org/pdf/2512.10675), [Raiden](https://arxiv.org/pdf/2612.36361)
- For: online adaptation recovered over 80% of base performance under injected hardware faults. — [Self-Adaptive VLA](https://arxiv.org/pdf/2609.30092)
- For: real-robot evaluation itself is becoming autonomous. ScaleEvals ran 3,000+ rollouts with 98% less active labour and r = 0.94 against manual ranking (abstract only). — [arXiv 2611.28411](https://arxiv.org/abs/2611.28411)
- Against: SureSim's estimator still needs paired real trials, and saves 20-25%, not 100%. — [SureSim](https://arxiv.org/pdf/2510.04354)
- Against: reliability remains low. On REPEAT, pi0.5 reached 80.42% +/- 5.42% on Cube in Hole over 200 autonomous rollouts and 82.75% +/- 3.29% on Cube Stacking over 500, far from the 99% that the authors cite for industry. — [REPEAT](https://arxiv.org/pdf/2612.30665)

### Inferences
- The fair conclusion: simulation for breadth and failure search; a small, matched, sequential set of real trials to correct bias and make the release decision.

### Gaps
- No study found showing that a policy approved purely in simulation met a stated reliability target in long-run physical deployment.
- Industry standards for learned-policy evaluation were not researched.
