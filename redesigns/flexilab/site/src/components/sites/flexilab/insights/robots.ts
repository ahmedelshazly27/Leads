import type { Post } from "./types";

export const robots: Post = {
  slug: "between-laboratory-agreement-robot-evaluation",
  type: "Benchmark",
  date: "December 30, 2026",
  title: "Between-laboratory agreement and sample size in real-robot policy evaluation",
  excerpt:
    "Seven laboratories compared the same seven robot policies and named three different winners. We separate sampling noise from real differences between laboratories, and derive how many sessions and how many laboratories a claim of superiority requires.",
  img: "/sites/flexilab/img/insights/robots.webp",
  alt: "Mean partial success of seven policies at each of seven laboratories, with the highest value at each laboratory highlighted",
  caption: "Mean partial success of seven policies at each laboratory. Coral marks the highest value.",
  body: [
    {
      kind: "p",
      text: "Robot control policies are compared by running them. A session on real hardware takes minutes, requires a person to reset the scene, and yields one noisy score. Published comparisons are consequently based on tens of trials at a single site. RoboArena offers an opportunity to examine what such comparisons are worth, because laboratories with the same robot platform evaluated the same policies on tasks of their own choice without knowing which policy was running [1, 2].",
    },
    {
      kind: "p",
      text: "In the release of August 2025, 599 sessions contain a score for each of the same seven policies. The score is the partial success, from 0 to 100%, assigned by the evaluator. The best policy, π0-FAST, reaches a mean of 46.0%. It ranks first at Berkeley, Montreal and UT Austin. A specialist version of PaliGemma FAST ranks first at Stanford, Penn and Washington, and PaliGemma FAST at Yonsei. We ask whether this disagreement means anything, and what would be needed to resolve it.",
    },
    { kind: "h", text: "A model of one session" },
    { kind: "p", text: "Let $y_{ijl}$ be the score of policy $j$ in session $i$ at laboratory $l$. We write" },
    { kind: "eq", tex: "y_{ijl} = \\mu + \\pi_j + s_i + (\\pi\\lambda)_{jl} + \\varepsilon_{ij}" },
    {
      kind: "p",
      text: "where $\\pi_j$ is the quality of the policy, $s_i$ the difficulty of the task in that session, $(\\pi\\lambda)_{jl}$ the extent to which laboratory $l$ favours policy $j$, and $\\varepsilon_{ij}$ the remaining variation. The estimated standard deviation of the session effect is 19 points and of the residual 27 points. Tasks differ greatly in difficulty, and even for a given task the outcome of one attempt is mostly noise.",
    },
    {
      kind: "p",
      text: "The session effect cancels when two policies are compared within the same session. For the difference $d_i = y_{i1}-y_{i2}$,",
    },
    { kind: "eq", tex: "\\operatorname{Var}(d_i) = \\sigma_1^2+\\sigma_2^2-2r\\,\\sigma_1\\sigma_2" },
    {
      kind: "p",
      text: "The correlation between the two leading policies is $r = 0.42$, and pairing reduces the variance by a factor of 1.7. A study that ran the policies on separate sets of tasks would need 1.7 times as many sessions for the same precision.",
    },
    { kind: "h", text: "Three winners are what chance predicts" },
    {
      kind: "p",
      text: "If laboratories were interchangeable, assigning the 599 sessions at random to laboratories of the same sizes would produce the same number of different winners. In 2,000 such permutations the mean number is 3.15, and 88% of them give three or more. The observation of three winners therefore contains no evidence that laboratories disagree on which policy is best. The leading policies are close, each laboratory contributes between 23 and 124 sessions, and the first place at one site is largely decided by noise.",
    },
    {
      kind: "p",
      text: "The size of the differences can be tested separately. The sum of squares of the interaction between policy and laboratory is 3.7 times its mean under permutation, larger than in any of 5,000 permutations (p = 0.0002). This result appears decisive, but it has a single source. The weakest policy, PaliGemma binning, trails the leader by 25 points at some laboratories and by 58 at others. When it is removed, the ratio falls to 1.4 and the evidence largely disappears (p = 0.07). For the six competitive policies the data do not establish a dependence on the laboratory, and they do not exclude one of moderate size.",
    },
    { kind: "h", text: "Sessions needed at one site" },
    {
      kind: "p",
      text: "For a mean paired difference $\\delta$ with standard deviation $\\sigma_d$, the number of sessions that detects it with power $1-\\beta$ in a two-sided test at level $\\alpha$ is",
    },
    { kind: "eq", tex: "n = \\left(\\frac{(z_{1-\\alpha/2}+z_{1-\\beta})\\,\\sigma_d}{\\delta}\\right)^{2}" },
    {
      kind: "p",
      text: "For 5% and 80% the sum of the two quantiles is 2.80. The standard deviation $\\sigma_d$ is close to 39 points for all pairs, so the required number depends almost only on the gap.",
    },
    {
      kind: "table",
      title: "Distance from the leading policy and sessions needed to confirm it",
      note: "Gaps in percentage points with 95% intervals. $\\tau$ is the estimated standard deviation of the gap between laboratories.",
      head: ["Policy", "Gap to π0-FAST", "Sessions", "$\\tau$"],
      rows: [
        ["PaliGemma FAST specialist", "2.1 (−1.0 to 5.2)", "2,695", "2.7"],
        ["PaliGemma FAST", "2.3 (−0.8 to 5.4)", "2,182", "4.0"],
        ["PaliGemma VQ", "5.1 (2.0 to 8.2)", "448", "0.0"],
        ["PaliGemma diffusion", "6.5 (3.3 to 9.6)", "290", "1.5"],
        ["π0", "12.4 (9.2 to 15.6)", "81", "4.0"],
        ["PaliGemma binning", "38.5 (35.4 to 41.7)", "9", "13.5"],
      ],
    },
    {
      kind: "p",
      text: "The same equation gives the probability of naming the better of two policies correctly after $n$ sessions, $\\Phi(\\delta\\sqrt{n}/\\sigma_d)$. For the two leaders it is 57% after 10 sessions, 65% after 50 and 71% after 100. A comparison with 50 trials, which is large by the standards of the field, would select the wrong policy in one case out of three if the gap is as estimated.",
    },
    { kind: "h", text: "Why more sessions at one laboratory are not sufficient" },
    {
      kind: "p",
      text: "The calculation above treats sessions as the only source of variation. If the gap itself differs between laboratories with variance $\\tau^2$, the mean over $L$ laboratories with $n$ sessions each has variance",
    },
    { kind: "eq", tex: "\\operatorname{Var}(\\hat\\delta) = \\frac{\\tau^2}{L}+\\frac{\\sigma_d^2}{L\\,n}" },
    {
      kind: "p",
      text: "The first term does not depend on $n$. A single laboratory can determine the gap under its own conditions with any precision, but its result for the population of laboratories retains an uncertainty of $\\tau$. The smallest gap that $L$ laboratories can establish, however long they work, is",
    },
    { kind: "eq", tex: "\\delta_{\\min} = (z_{1-\\alpha/2}+z_{1-\\beta})\\,\\frac{\\tau}{\\sqrt{L}}" },
    {
      kind: "p",
      text: "We estimated $\\tau^2$ from the seven laboratory means $\\hat\\delta_l$ with sampling variances $v_l$ and weights $w_l = 1/v_l$, using the method of DerSimonian and Laird [3], which is standard in the synthesis of clinical trials:",
    },
    {
      kind: "eq",
      tex: "\\hat\\tau^2 = \\max\\!\\left(0,\\; \\frac{\\sum_l w_l(\\hat\\delta_l-\\bar\\delta)^2-(L-1)}{\\sum_l w_l-\\sum_l w_l^2/\\sum_l w_l}\\right)",
    },
    {
      kind: "plot",
      title: "Smallest gap that can be established, by number of sessions and laboratories",
      note: "Computed with $\\sigma_d = 39$ and $\\tau = 2.7$ points, the values for the two leading policies, at 80% power. The dashed line assumes no difference between laboratories.",
      img: "/sites/flexilab/img/insights/robots-floor.webp",
      alt: "Detectable gap against total sessions, levelling off near 8 points for one laboratory and near 3 points for seven",
    },
    {
      kind: "p",
      text: "For the two leading policies $\\hat\\tau = 2.7$ points. One laboratory then cannot establish a gap below 7.6 points, and seven laboratories cannot establish one below 2.9. The estimated gap of 2.1 lies under both limits. Fourteen laboratories would be the minimum, each with an unlimited number of sessions. The 2,695 sessions in Table 1 are therefore a lower bound that applies only if laboratories do not differ.",
    },
    {
      kind: "p",
      text: "The estimate of $\\tau$ is itself poorly determined. Its 95% interval by the Q-profile method extends from 0 to 11.7 points. Seven laboratories are few for estimating a variance between laboratories, and the design conclusion should be read as conditional on the value. The direction does not depend on it: for a fixed budget of sessions, distributing them over more laboratories is never worse and is better whenever $\\tau > 0$.",
    },
    { kind: "h", text: "Graded and binary scores" },
    {
      kind: "p",
      text: "Most publications report whether the task was completed. For the same sessions we compared the information in binary success with that in the graded score. The relative efficiency is the ratio of the squared standardised effects,",
    },
    {
      kind: "eq",
      tex: "\\eta = \\left(\\frac{\\delta_{\\mathrm{graded}}/\\sigma_{\\mathrm{graded}}}{\\delta_{\\mathrm{binary}}/\\sigma_{\\mathrm{binary}}}\\right)^{2}",
    },
    {
      kind: "p",
      text: "which equals the factor by which binary scoring increases the number of sessions. It is 4.7 for the weakest policy, 1.7 for π0, 1.5 for the diffusion policy and 1.3 for the VQ policy. For the two closest competitors it is 0.9 and 0.8, so that graded scores bring no advantage there, although with gaps of this size the ratio is hardly determined. Graded scoring helps mainly to recognise inferior policies early. In direct comparisons it has a further use: in 653 of 796 pairs both policies had the same binary result, and in 504 of these the evaluator still preferred one.",
    },
    { kind: "h", text: "Implications for evaluation" },
    {
      kind: "p",
      text: "Differences between policies fall into three ranges. Above about 10 points, fewer than 150 paired sessions are sufficient, and one careful laboratory can settle the matter. Between 5 and 10 points several hundred sessions at several sites are needed. Below 5 points the question exceeds the resources of a single study, and the appropriate statement is that the policies were not distinguished. Bakshi and Bose reached a compatible conclusion for a later release, in which neighbouring ranks change after the removal of a few votes [4].",
    },
    {
      kind: "p",
      text: "The model also gives a procedure for planning. Pilot sessions provide $\\sigma_d$, the smallest difference that matters for the application provides $\\delta$, and an assumed $\\tau$ provides the number of sites. If the result exceeds the budget, this is known before the robots are started. In industry the same structure applies with laboratories replaced by plants, production lines or customers, and the first term of the variance is the reason why a system that performed well at one site may not do so at the next.",
    },
    { kind: "h", text: "Limits of the evidence" },
    {
      kind: "p",
      text: "Laboratories chose their own tasks, so that $\\tau$ includes differences between tasks as well as between sites. The scores were assigned by the evaluators and are bounded between 0 and 100%, which the additive model ignores. The gaps used to compute sample sizes are estimates from the same data, and the leader was selected as the highest of seven, which tends to exaggerate its lead. The policies date from 2025 and one robot platform was used throughout.",
    },
    {
      kind: "p",
      text: "With 599 sessions, π0-FAST ranks first in 86% of bootstrap resamples. This is moderate support for its position. It is not a demonstrated superiority over the two policies behind it, and more sessions from the same seven laboratories would be unlikely to produce one.",
    },
  ],
  references: [
    {
      text: "Atreya P, Pertsch K, Lee T, et al. RoboArena: distributed real-world evaluation of generalist robot policies. arXiv:2506.18123, 2025.",
      href: "https://arxiv.org/abs/2506.18123",
    },
    {
      text: "RoboArena. Data release of 5 August 2025. Hugging Face. MIT licence.",
      href: "https://huggingface.co/datasets/RoboArena/DataDump_08-05-2025",
    },
    {
      text: "DerSimonian R, Laird N. Meta-analysis in clinical trials. Controlled Clinical Trials 7(3):177-188, 1986.",
      href: "https://doi.org/10.1016/0197-2456(86)90046-2",
    },
    {
      text: "Bakshi S, Bose A. Judging the Robot Arena: cheap video-language models versus human A/B votes. arXiv:2612.02846, 2026.",
      href: "https://arxiv.org/abs/2612.02846",
    },
  ],
  code: ["robots.py", "robots_model.py"],
};
