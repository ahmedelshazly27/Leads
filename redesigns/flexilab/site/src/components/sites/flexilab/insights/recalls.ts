import type { Post } from "./types";

export const recalls: Post = {
  slug: "recall-recurrence-software-hardware",
  type: "Analysis",
  date: "December 30, 2026",
  title: "Recurrence of US vehicle recalls after software and hardware remedies, 2015 to 2023",
  excerpt:
    "Vehicle recalls remedied by software are followed by a second recall of the same vehicles about three times as often as those remedied with parts. We separate how much of that excess belongs to the software, to its installation, to one manufacturer and to the ability to detect a failed repair.",
  img: "/sites/flexilab/img/insights/recalls.webp",
  alt: "Filing dates of 123 recalls whose remedy was recalled again within three years, in three rows by remedy type",
  caption:
    "Filing dates of the 123 recalls followed by a recurrence within three years, by remedy type. Coral marks remedies that involve software.",
  body: [
    {
      kind: "p",
      text: "When a vehicle is recalled a second time for a defect that has already been repaired, one of two things has failed. Either the remedy was inadequate, or it was adequate and did not reach the vehicle. The distinction matters because the two failures call for different controls: the first for better verification of the design change, the second for verification of the installed state on each vehicle. Recall statistics normally combine them.",
    },
    {
      kind: "p",
      text: "US manufacturers describe the defect and the remedy of every safety recall in public filings held by the National Highway Traffic Safety Administration [1]. Software now provides the remedy in a large and growing share of them, 32.2% of car and light-truck campaigns in 2025 by one count [2]. An analysis of 2026 filings found that 41 of 716 vehicle recalls repaired an earlier recall whose remedy had not held [3]. We found no published comparison between software and hardware remedies, and therefore constructed one from 7,472 vehicle recalls filed between 2015 and 2023.",
    },
    { kind: "h", text: "A two-component model of failed remedies" },
    {
      kind: "p",
      text: "Let $\\pi_R$ be the probability that a remedy is inadequate even when performed as instructed, and $\\pi_I$ the probability that a campaign contains enough incorrect installations to require a second one. A failure is only observed if it is detected and reported, which happens with probabilities $d_R$ and $d_I$. If the two mechanisms act independently, the probability that a recall is observed to recur is",
    },
    {
      kind: "eq",
      tex: "\\begin{aligned}P_{\\mathrm{obs}} &= 1-(1-d_R\\,\\pi_R)(1-d_I\\,\\pi_I)\\\\ &\\approx d_R\\,\\pi_R + d_I\\,\\pi_I\\end{aligned}",
    },
    {
      kind: "p",
      text: "The approximation holds because both terms are small. Two consequences follow. The components can be estimated separately if the cause of each recurrence is known, since the total is close to additive. And a comparison between software and hardware compares products of failure and detection, so that a difference in $d$ is indistinguishable from a difference in $\\pi$ without further information. We return to the second point below because it sets the limit on what these data can show.",
    },
    { kind: "h", text: "Recurrence by type of remedy" },
    {
      kind: "p",
      text: "Campaigns were classified by matching terms in the sentences of the filing that describe the remedy. Terms such as software, firmware, reprogram and over-the-air define the software class, and verbs such as replace, install, tighten and weld the parts class. Campaigns that match both form a third class, and 508 campaigns (6.4%) that match neither were set aside. A recurrence is a later campaign, filed within three years, that requires vehicles already repaired under the first campaign to be repaired again. Extensions to additional vehicles were not counted. Each candidate was read and assigned to the remedy or to its installation.",
    },
    {
      kind: "table",
      title: "Recurrence within three years, separated by cause",
      note: "Exact 95% confidence intervals in brackets. The last two columns estimate $d_I\\pi_I$ and $d_R\\pi_R$.",
      head: ["Remedy", "Count", "Rate", "Due to installation", "Due to remedy"],
      rows: [
        ["Parts only", "74 of 6,644", "1.1% (0.9 to 1.4%)", "0.20%", "0.92%"],
        ["Software only", "31 of 612", "5.1% (3.5 to 7.1%)", "2.61%", "2.45%"],
        ["Software and parts", "18 of 216", "8.3% (5.0 to 12.9%)", "1.39%", "6.94%"],
      ],
    },
    {
      kind: "p",
      text: "The decomposition shows two different patterns. For software alone, the installation component is 13 times that of parts, while the component due to the remedy itself is 2.7 times that of parts. For remedies combining software and parts the excess lies almost entirely in the remedy, at 7.5 times the parts rate. One interpretation is that combined remedies address defects whose cause is not confined to either domain, and which are for that reason harder to correct at the first attempt. The filings do not allow this to be tested.",
    },
    {
      kind: "plot",
      title: "Cumulative proportion of recalls followed by a second recall of repaired vehicles",
      note: "Each step is one recurrence. All curves refer to campaigns filed from 2015 to 2023.",
      img: "/sites/flexilab/img/insights/recalls-time.webp",
      alt: "Step curves of cumulative recurrence over three years, highest for software and parts, then software only, then parts only",
    },
    {
      kind: "p",
      text: "The curves in Figure 1 have not levelled off at three years, so the proportions are lower bounds for the long-term rate. The time scale also differs by cause. Software recurrences attributed to installation were filed a median of 718 days after the first recall, against 463 days for those attributed to the remedy. An inadequate remedy reveals itself when the defect reappears. A missing installation produces no new symptom and is found only when somebody examines the records.",
    },
    { kind: "h", text: "Dependence between recalls" },
    {
      kind: "p",
      text: "Two recalls from one manufacturer share engineering processes, dealers and reporting practice, and cannot be treated as independent observations. We modelled recurrence with a logistic regression that adjusts for the size of the campaign and the filing year,",
    },
    { kind: "eq", tex: "\\operatorname{logit} P(Y_{i}=1) = \\beta_0 + \\beta_1 S_i + \\beta_2 \\log_{10} V_i + \\gamma_{t(i)}" },
    {
      kind: "p",
      text: "where $S_i$ indicates that software is part of the remedy, $V_i$ is the number of vehicles and $\\gamma_t$ is an intercept for each year. The variance of the estimate was computed with the cluster-robust estimator, in which the score contributions $u_i = x_i(y_i-\\hat p_i)$ are summed within each manufacturer $g$ before they are squared,",
    },
    { kind: "eq", tex: "\\widehat{V} = H^{-1}\\Bigl(\\sum_{g} U_g U_g^{\\top}\\Bigr)H^{-1}, \\qquad U_g=\\sum_{i\\in g} u_i" },
    {
      kind: "p",
      text: "with $H$ the information matrix. The odds ratio for software is $e^{\\hat\\beta_1} = 3.08$ (95% CI 1.43 to 6.64, p = 0.004). The clustered standard error of $\\hat\\beta_1$ is 0.392 and the conventional one 0.198. Their squared ratio, the design effect, is 3.9: for this comparison the recalls carry about a quarter of the information that the same number of independent recalls would carry. An analysis that ignores the clustering would report an interval half as wide as the data support.",
    },
    {
      kind: "p",
      text: "The dependence has an identifiable source. Of the 49 recurrences that involve software, 23 belong to Ford, which filed a series of campaigns in 2025 for repairs recorded as complete without the correct software installed. Without Ford the odds ratio falls to 1.98 (1.04 to 3.78). Omitting any other of the twelve manufacturers with the most recurrences leaves it between 2.9 and 3.4.",
    },
    {
      kind: "p",
      text: "A sharper test compares each manufacturer only with itself. Giving every manufacturer its own intercept $\\alpha_g$ and conditioning on the number of recurrences it had removes $\\alpha_g$ from the likelihood, together with every characteristic of the manufacturer that is constant over the period, including its general diligence in reporting:",
    },
    {
      kind: "eq",
      tex: "L(\\beta)=\\prod_{g}\\frac{\\exp\\bigl(\\sum_{i\\in g} y_i\\,x_i^{\\top}\\beta\\bigr)}{\\sum_{d\\in D_g}\\exp\\bigl(\\sum_{i\\in g} d_i\\,x_i^{\\top}\\beta\\bigr)}",
    },
    {
      kind: "p",
      text: "Here $D_g$ contains all ways of distributing the observed number of recurrences over the recalls of manufacturer $g$. Thirty manufacturers with 3,715 recalls contribute information. The within-manufacturer odds ratio is 3.29 (2.19 to 4.92), and 1.89 (1.15 to 3.12, p = 0.013) without Ford. The association is therefore not produced by a few manufacturers that both use more software and report more failures.",
    },
    { kind: "h", text: "How much detection bias would explain the difference" },
    {
      kind: "p",
      text: "The within-manufacturer comparison does not remove a difference in detectability between the two kinds of repair, because that difference exists inside every manufacturer. Software versions are recorded electronically and can be audited from a desk. A bolt tightened to the wrong torque leaves no record. Since rates are low, odds ratios approximate risk ratios, and the model above gives",
    },
    { kind: "eq", tex: "\\mathrm{OR}_{\\mathrm{obs}}\\;\\approx\\;\\frac{\\pi_S}{\\pi_P}\\cdot\\frac{d_S}{d_P}" },
    {
      kind: "p",
      text: "If software and hardware remedies failed equally often, failed software remedies would have to be detected 3.1 times as often as failed hardware remedies to produce the observed value, and 1.4 times as often to reach the lower confidence limit. Without Ford the corresponding factors are 2.0 and 1.04. For an unmeasured confounder $U$, the equivalent quantity is the E-value [4],",
    },
    { kind: "eq", tex: "E = \\mathrm{RR}+\\sqrt{\\mathrm{RR}\\,(\\mathrm{RR}-1)}" },
    {
      kind: "p",
      text: "which is the minimum strength of association that $U$ must have with both software and recurrence in order to account for the result. It is 5.6 for the estimate and 2.2 for its lower limit, and 3.4 and 1.2 without Ford.",
    },
    {
      kind: "p",
      text: "A detection ratio of three is plausible for installation failures, for the reason given above. It is less plausible for inadequate remedies, which are discovered through the return of the original defect whether the remedy was software or hardware. The adjusted odds ratio restricted to these cases is 2.29 (1.25 to 4.23), or 2.03 (0.98 to 4.21) without Ford. We regard this as the most defensible estimate of a difference between the remedies themselves. It is about two, and its uncertainty extends to no difference once the largest contributor is removed.",
    },
    { kind: "h", text: "What an installation audit has to achieve" },
    {
      kind: "p",
      text: "The installation component can be measured directly by checking a sample of vehicles recorded as repaired. If a fraction $f$ of them does not have the remedy, the probability that a random sample of $n$ vehicles contains no such case is $(1-f)^n$. To find at least one with probability $1-\\alpha$ requires",
    },
    { kind: "eq", tex: "n \\ge \\frac{\\ln \\alpha}{\\ln(1-f)} \\approx \\frac{-\\ln\\alpha}{f}" },
    {
      kind: "p",
      text: "Ford reported that 97.8% of the repairs under one campaign had the correct software [5], which corresponds to $f = 0.022$. At 95% confidence 135 vehicles would have been sufficient to reveal the problem, independent of the size of the fleet. For $f = 0.005$ the number is 598. Set against campaigns of tens or hundreds of thousands of vehicles these are small samples, although they must be drawn at random from completed repairs and the check must read the installed version from the vehicle and not from the repair record. The same filing reports that the audit tool itself contained an error, which had closed 12 vehicles wrongly.",
    },
    {
      kind: "p",
      text: "The general point is that a passed release test provides evidence about $\\pi_R$ and none about $\\pi_I$. In this sample the two components are of equal size for software remedies.",
    },
    { kind: "h", text: "Limits of the evidence" },
    {
      kind: "p",
      text: "The remedy class was inferred from short texts, and a replacement part may contain new software that the filing does not mention, which would move software cases into the parts class and weaken the observed contrast. Recurrences that do not cite the earlier campaign are missed. The 123 recurrences and their causes were coded once, with the assistance of a language model, and have not been checked by a second coder. The list is supplied with the code so that this can be done. Campaigns filed in late 2023 had slightly less than three years of follow-up. The conditional model has only 30 informative manufacturers, and its interval does not account for remaining dependence between recalls of one manufacturer.",
    },
    {
      kind: "p",
      text: "Within these limits, the data support three statements. Recalls with a software remedy recur more often. About half of the software-only recurrences are failures of installation, a category that is almost absent for parts. The difference that remains after these are removed is roughly twofold and not firmly established outside the largest contributor.",
    },
  ],
  references: [
    {
      text: "National Highway Traffic Safety Administration. Recalls flat file, 2010 onwards. Accessed December 2026.",
      href: "https://static.nhtsa.gov/odi/ffdd/rcl/FLAT_RCL_POST_2010.zip",
    },
    {
      text: "Zilocar. Software share of US recalls by automaker, NHTSA data 2010 to 2026. November 2026.",
      href: "https://zilocar.com/vehicle-news/software-recall-share-automakers-nhtsa-data-vin-check-2026",
    },
    { text: "Tacit AI. When the recall fix fails. November 2026.", href: "https://tacitx.ai/blog/recall-remedy-failures-2026/" },
    {
      text: "VanderWeele TJ, Ding P. Sensitivity analysis in observational research: introducing the E-value. Annals of Internal Medicine 167(4):268-274, 2017.",
      href: "https://doi.org/10.7326/M16-2607",
    },
    {
      text: "Ford Motor Company. Part 573 safety recall report 25V-345. NHTSA, 2025.",
      href: "https://static.nhtsa.gov/odi/rcl/2025/RCLRPT-25V345-6863.pdf",
    },
  ],
  code: ["recalls.py", "recalls_model.py", "repeat_recalls.csv"],
};
