import type { Post } from "./types";

export const driving: Post = {
  slug: "statistical-power-driverless-safety-record",
  type: "Analysis",
  date: "December 30, 2026",
  title: "Statistical resolution of a 339 million mile driverless safety record",
  excerpt:
    "A crash record of 339 million driverless miles is large enough to settle some questions and too small for others. We derive the exposure each question needs, show where the human benchmark becomes the limiting uncertainty, and ask what the record implies for the next software version.",
  img: "/sites/flexilab/img/insights/driving.webp",
  alt: "Ranges for five crash outcomes relative to the human benchmark, narrow for frequent outcomes and wide for fatal crashes",
  caption:
    "Crash rate relative to the human benchmark (vertical line), with 95% intervals. The benchmark for fatal crashes is a national rate that is not matched to the same roads.",
  body: [
    {
      kind: "p",
      text: "The safety of an automated driving system is usually argued by comparing the number of crashes it has had with the number human drivers would have had over the same distance. The argument is statistical, and its strength depends on three quantities that are seldom stated together: how many events were observed, how well the human rate is known, and whether the miles were driven by the system under discussion. Waymo's public release of 16 December 2026 covers 339.1 million miles without a human driver [1] and is large enough to examine each of the three with real numbers.",
    },
    { kind: "h", text: "Crashes as a counting process" },
    {
      kind: "p",
      text: "If crashes of a given severity occur independently and at a constant rate $\\lambda$ per mile, the number observed in $m$ miles follows a Poisson distribution with mean $\\lambda m$. When no event is observed, the hypothesis that the rate is $\\lambda_0$ or higher can be rejected at level $\\alpha$ if $e^{-\\lambda_0 m} \\le \\alpha$, that is after",
    },
    { kind: "eq", tex: "m_0 = \\frac{-\\ln \\alpha}{\\lambda_0}" },
    {
      kind: "p",
      text: "With $\\alpha = 0.05$ the numerator is 3.0. The human rates implied by the release are 1.77 airbag crashes and 0.225 serious-injury crashes per million miles, and the RAND Corporation gives 1.58 fatal involvements per 100 million miles [2]. The event-free distances are therefore 1.7, 13.3 and 190 million miles.",
    },
    {
      kind: "p",
      text: "These figures are minimum requirements and apply only if nothing happens. When events do occur, the interval for the rate given $k$ events is obtained by inverting the Poisson distribution, and can be written with chi-squared quantiles,",
    },
    { kind: "eq", tex: "\\left[\\frac{\\chi^2_{\\alpha/2,\\,2k}}{2m},\\;\\frac{\\chi^2_{1-\\alpha/2,\\,2k+2}}{2m}\\right]" },
    {
      kind: "p",
      text: "The release contains 4 serious-injury crashes, which gives 0.012 per million miles (95% interval 0.003 to 0.030). It marks 3 crashes as involving a fatality, irrespective of fault, two of them secondary crashes. The resulting rate is 0.88 per 100 million miles (0.18 to 2.59). The interval contains the human value of 1.58, so the record neither demonstrates nor excludes a lower fatality rate. Waymo states the same and publishes no separate fatality comparison [1].",
    },
    { kind: "h", text: "The exposure needed for a real difference" },
    {
      kind: "p",
      text: "A more useful question is how far a fleet must drive to demonstrate a reduction that actually exists. Suppose the true rate is $(1-\\rho)\\lambda_0$. Superiority is claimed if at most $c$ events are observed, where $c$ is chosen so that the false claim has probability $\\alpha$. The required exposure is the smallest $m$ for which some $c$ satisfies both conditions,",
    },
    {
      kind: "eq",
      tex: "\\begin{gathered}\\sum_{k=0}^{c}\\frac{(\\lambda_0 m)^k e^{-\\lambda_0 m}}{k!}\\le \\alpha\\\\[4pt] \\sum_{k=0}^{c}\\frac{((1-\\rho)\\lambda_0 m)^k e^{-(1-\\rho)\\lambda_0 m}}{k!}\\ge 1-\\beta\\end{gathered}",
    },
    { kind: "p", text: "A normal approximation shows how the solution scales. Since the variance of a Poisson count equals its mean," },
    { kind: "eq", tex: "\\lambda_0\\, m \\;\\approx\\; \\left(\\frac{z_{1-\\alpha}+z_{1-\\beta}\\sqrt{1-\\rho}}{\\rho}\\right)^{2}" },
    {
      kind: "p",
      text: "The expected number of human events, and not the distance, determines the power. The exposure is inversely proportional to the rate and, for small reductions, to the square of $\\rho$. Halving the effect to be demonstrated quadruples the distance.",
    },
    {
      kind: "plot",
      title: "Exposure needed to demonstrate a reduction with 80% power",
      note: "Exact one-sided Poisson test at the 5% level. Both the reduction and the rate are relative to the human benchmark. Small irregularities arise because the critical count is an integer.",
      img: "/sites/flexilab/img/insights/driving-power.webp",
      alt: "Required exposure on a logarithmic scale against true reduction for fatal, serious-injury and airbag crashes, with a line at 339 million miles",
    },
    {
      kind: "p",
      text: "Figure 1 gives the exact solution. A 50% reduction in fatal crashes requires 1.23 billion miles and a 20% reduction 8.9 billion, in agreement with the 1.2 and 8.9 billion in RAND's corrected report [2], which superseded the well-known figures of 2016 [3]. At 339 million miles, only a reduction of more than about 83% in fatal crashes would be likely to be confirmed. For serious injuries the present exposure suffices for reductions above roughly 30%, and for airbag crashes for any reduction of practical interest.",
    },
    { kind: "h", text: "When the benchmark limits the comparison" },
    {
      kind: "p",
      text: "The human rate is also an estimate. The release reports it in several versions, which differ in whether human crashes are reweighted to the streets on which the fleet drives and whether injury crashes are corrected for underreporting [4].",
    },
    {
      kind: "table",
      title: "Any-injury crashes under four versions of the benchmark",
      note: "215 crashes were observed in every row. Intervals as published.",
      head: ["Adjustment of the benchmark", "Expected", "Reduction", "95% CI"],
      rows: [
        ["Streets and underreporting", "1,355", "84%", "82 to 87%"],
        ["Underreporting", "1,068", "80%", "77 to 83%"],
        ["Streets", "926", "77%", "73 to 80%"],
        ["None", "730", "71%", "66 to 75%"],
      ],
    },
    {
      kind: "p",
      text: "Each interval is 5 to 9 points wide, while the estimates themselves span 13 points. To combine the two sources of uncertainty, consider the logarithm of the rate ratio. For $k$ observed events the sampling variance is approximately $1/k$. If $\\sigma_b$ denotes the uncertainty of the log benchmark,",
    },
    { kind: "eq", tex: "\\operatorname{Var}(\\ln \\widehat{\\mathrm{RR}}) \\;\\approx\\; \\frac{1}{k} + \\sigma_b^2" },
    {
      kind: "p",
      text: "Additional mileage reduces only the first term. The two are equal at $k^{*} = 1/\\sigma_b^2$ events, beyond which further driving yields little. The standard deviation of the four log benchmarks in Table 1 is 0.26. This value is a measure of scale and not a formal standard error, because the versions are alternatives of unequal merit and not random draws. Taken as an indication, it gives $k^{*} \\approx 15$. With 215 injury crashes the sampling term is 0.07 against 0.26 for the benchmark. The comparison passed the point of diminishing returns long ago, and a better description of human driving on the same streets would now be more valuable than another hundred million miles.",
    },
    {
      kind: "p",
      text: "The situation is reversed for serious injuries, where $1/\\sqrt{4} = 0.5$ dominates. The result is correspondingly sensitive to classification. The release notes state that counting all unresolved cases as serious would raise the number from 4 to 8. The rate would double and the reduction would change from 95% to 90%.",
    },
    {
      kind: "p",
      text: "An external check exists for the frequent outcomes. The Insurance Institute for Highway Safety, using about 50 million miles and its own methods, found 68% fewer police-reportable crashes overall and 35% fewer in San Francisco [5]. The direction agrees. The range between cities is a reminder that a pooled ratio is an average over the places driven.",
    },
    { kind: "h", text: "Dependent events" },
    {
      kind: "p",
      text: "The Poisson model assumes that one crash carries no information about the next. Vehicles that run identical software violate this assumption in principle, because a defect is present in all of them at once. A simple description lets the rate itself vary between periods or versions with mean $\\lambda$ and variance $\\sigma_\\lambda^2$. The variance of the count is then",
    },
    {
      kind: "eq",
      tex: "\\operatorname{Var}(K) = \\lambda m + \\sigma_\\lambda^2 m^2 = \\phi\\,\\lambda m, \\qquad \\phi = 1 + \\frac{\\sigma_\\lambda^2 m}{\\lambda}",
    },
    {
      kind: "p",
      text: "To first order all exposures derived above are multiplied by the dispersion $\\phi$. For $\\phi = 2$ the event-free distance for serious injuries increases from 13.3 to 26.6 million miles. More important is the form of the second term. It grows with the square of the distance, so that for a shared defect more vehicles driving at the same time add little information. The public files do not contain software versions, and $\\phi$ cannot be estimated from them.",
    },
    { kind: "h", text: "What the record says about the next version" },
    {
      kind: "p",
      text: 'The record was accumulated by a succession of software versions, and a safety decision concerns the version about to be released. Koopman describes totals that are not grouped by version as "statistically questionable, or even invalid" [6]. Waymo replies that division by version would reduce statistical power, and that its confidence in a release rests on its safety framework [1]. The disagreement can be made quantitative.',
    },
    {
      kind: "p",
      text: "Let $a \\in [0,1]$ be the weight given to a mile driven by earlier versions when judging the new one. In the power prior approach [7] the earlier likelihood is raised to the power $a$. With a Gamma prior of shape $\\tfrac12$ (the Jeffreys prior), $k_0$ events in $m_0$ earlier miles and no events in $m$ new miles, the posterior for the rate of the new version is",
    },
    { kind: "eq", tex: "\\lambda \\mid \\text{data} \\;\\sim\\; \\operatorname{Gamma}\\!\\left(\\tfrac12 + a k_0,\\; a m_0 + m\\right)" },
    {
      kind: "p",
      text: "and the claim that $\\lambda < \\lambda_0$ is supported when its posterior probability exceeds 95%. For serious injuries, with $k_0 = 4$ and $m_0 = 339$ million miles, we solved for the event-free distance $m$ as a function of $a$.",
    },
    {
      kind: "table",
      title: "Event-free miles a new version needs to support a serious-injury rate below the human one",
      note: "Posterior probability of 95%. The value for zero weight is lower than 13.3 because of the prior.",
      head: ["Weight of earlier miles", "Miles needed (million)"],
      rows: [
        ["0%", "8.5"],
        ["1%", "5.6"],
        ["2%", "2.6"],
        ["2.9% or more", "0"],
      ],
    },
    {
      kind: "p",
      text: "The requirement vanishes at a weight of 2.9%. If an earlier mile is worth even three hundredths of a new one, the claim is already established before the version has driven at all, and if it is worth nothing, several million miles are required. The conclusion therefore depends almost entirely on $a$, and $a$ is not a statistical quantity. It expresses how far the new software can differ in behaviour from the old, which can only be answered by engineering evidence about the change.",
    },
    {
      kind: "p",
      text: "The record could in principle reveal afterwards that the assumption was wrong. Consider a new version whose rate is twice that of its predecessor. Taking the earlier rate as known, the exposure needed to detect this with 80% power is",
    },
    {
      kind: "table",
      title: "Exposure needed to detect that a new version is worse than its predecessor",
      note: "Million miles. One-sided exact Poisson test, 5% level, 80% power.",
      head: ["Outcome", "1.5 times the rate", "Twice the rate", "Three times the rate"],
      rows: [
        ["Any injury", "48", "15", "5"],
        ["Airbag", "102", "31", "11"],
        ["Serious injury", "2,560", "784", "279"],
      ],
    },
    {
      kind: "p",
      text: "A doubling of the serious-injury rate would remain undetected for more than twice the distance driven in the entire history of the service. This follows from the low rate itself: the safer a system is, the longer its crash record takes to show that it has become less safe. More frequent outcomes respond sooner, and they are useful as early indicators to the extent that they share causes with the severe ones.",
    },
    {
      kind: "p",
      text: "For a system with less exposure than a robotaxi fleet the implication is stronger. A delivery robot, an industrial vehicle or a newly deployed driving system will not accumulate 13 million miles between releases. The evidence for a release must then come from tests that produce the relevant situations deliberately, so that the number of informative events is chosen by the experimenter and no longer limited by their natural rate. The argument from the record and the argument from tests are complementary: the record calibrates what the tests are worth, and the tests justify the weight $a$.",
    },
    { kind: "h", text: "Limits of the evidence" },
    {
      kind: "p",
      text: "Counts and benchmarks were supplied by the operator under evaluation, and we did not reconstruct them. The fatal benchmark is a national figure for passenger vehicles that is not matched to the roads, times or speeds of the fleet. The calculation for a changed rate treats the previous rate as known, which understates the exposure required, most of all for serious injuries where it rests on 4 events. The power prior assumes one weight for all earlier miles, whereas recent versions are presumably more relevant than older ones.",
    },
    {
      kind: "p",
      text: "The record establishes, for this operator and these streets, that injury and airbag crashes are much less frequent than the benchmark. It does not resolve fatal crashes. Its bearing on a future version is determined by an assumption that the record cannot verify.",
    },
  ],
  references: [
    { text: "Waymo. Safety Impact data and release notes. 16 December 2026.", href: "https://waymo.com/safety/impact/" },
    {
      text: "RAND Corporation. Correction and update to Driving to Safety. RR-1478-2, December 2026.",
      href: "https://www.rand.org/pubs/research_reports/RR1478-2.html",
    },
    {
      text: "Kalra N, Paddock SM. Driving to Safety. RAND Corporation, RR-1478, 2016.",
      href: "https://www.rand.org/pubs/research_reports/RR1478.html",
    },
    {
      text: "Kusano KD, Scanlon JM, Chen YH, McMurry TL, Gode T, Victor T. Comparison of Waymo rider-only crash rates by crash type to human benchmarks at 56.7 million miles. arXiv:2505.01515, 2025.",
      href: "https://arxiv.org/abs/2505.01515",
    },
    {
      text: "Insurance Institute for Highway Safety. Waymo's driverless cars crash less often than people. 2026.",
      href: "https://www.iihs.org/news/detail/waymos-driverless-cars-crash-less-often-than-people",
    },
    {
      text: "Koopman P. A guide to the limitations of robotaxi safety claims. September 2026.",
      href: "https://avsafety.substack.com/p/a-guide-to-the-limitations-of-robotaxi",
    },
    {
      text: "Ibrahim JG, Chen MH. Power prior distributions for regression models. Statistical Science 15(1):46-60, 2000.",
      href: "https://doi.org/10.1214/ss/1009212673",
    },
  ],
  code: ["driving.py", "driving_model.py"],
};
