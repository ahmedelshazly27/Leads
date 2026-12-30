# Vehicles and physical AI: prior work (checked 30 Dec 2026)

[opened] = I read the source text. [abstract] = abstract or landing page only. [snippet] = search result only: do not cite until opened. "Derived" = my arithmetic.

## 1. US recalls

### Share of recalls fixed by software: already published, several times
- **Zilocar, 8 Nov 2026** [opened] https://zilocar.com/vehicle-news/software-recall-share-automakers-nhtsa-data-vin-check-2026
  - Same file we would use (FLAT_RCL_POST_2010). "18.1% (1,018 of 5,619) of US car and light-truck recall campaigns filed 2010-2026 prescribe a software remedy".
  - By year: 2010 8.6%, 2012 8.2%, 2015 15.5%, 2016 12.3%, 2020 14.6%, 2022 22.4%, 2023 22.9%, 2024 26.6%, 2025 32.2% (148 of 459), 2026 partial 29.5%.
  - Definition: corrective-action text matches software / reprogram / firmware / reflash / over-the-air / OTA. Cars and light trucks from 42 named manufacturers.
  - **Denominator warning:** the same classifier on all "vehicle" records gives 10.7% (1,477 of 13,743), because 59% are RVs, buses, trucks, trailers etc.
- **CarWhere, 27 Sep 2026** [opened] https://www.carwhere.com/research/studies/recall-burden
  - 12.1% (2016) to 31.8% (2025); consumer light-vehicle brands; software "may accompany a hardware fix".
- **DeMayo Law, 2024**, read through a news report, not the original [opened, secondary] https://news.dealershipguy.com/p/software-related-vehicle-recalls-surge-since-2014-2024-09-27
  - 34 of 277 (12%) in 2014; 61 of 380 (16%) in 2021; 82 of 356 (23%) in 2023.
- **Recall Masters, 2025 report**, read through a trade report [opened, secondary] https://digitaldealer.com/news/recalls-were-up-in-2025-but-so-were-completed-repairs-state-of-recalls-report/170858/
  - 119 campaigns, 8,192,000 vehicles for software and electronics *defects*. This counts causes, not remedies.
- Stout, AlixPartners: no usable figure found.

### Completion of software recalls
- Jenkins, Ross and Carter, Studies in Knowledge and Innovation 2(12), Dec 2026 [abstract] https://pagetree.org/ski/article/view/287
  - 4,037 campaigns, 2020-2024. Median reported remedy share at the fourth quarterly report: over-the-air wording 94.5%, software without over-the-air wording 73.3%. First report: 75.6% and 28.3%.
- GAO-24-106356 (Jan 2024) [opened, mirror copy; gao.gov blocked] https://www.carsandracingstuff.com/library/reports/7423b.pdf ; official page https://www.gao.gov/products/gao-24-106356
  - NHTSA officials "now see a larger number of recalls that can be remedied with over-the-air software updates; these recalls have very high completion rates because vehicle owners must do very little". No number is given.

### Recalls of earlier recall repairs: one direct precedent, one year only
- **Tacit AI, "When the Recall Fix Fails", 13 Nov 2026** (vendor blog) [opened] https://tacitx.ai/blog/recall-remedy-failures-2026/
  - "41 of 716 vehicle recalls filed in 2026 up to 12 November (5.7%) repair an earlier recall whose remedy did not hold", about 3.5 million vehicles.
  - 18 remedies did not stop the failure; 18 were carried out wrong; 4 used a defective part; 1 caused a new fault. Median gap 637 days. Another 28 (3.9%) only expand an earlier recall.
  - 9 of the 41 come from one manufacturer's audit of software updates that may never have been installed; without them, 32 of 716 (4.5%) and 425 days.
  - Definition: "vehicles already repaired under an earlier recall need a new remedy". Method: text search gave 95 candidates, all read by hand, then the Part 573 reports. **No** software v hardware comparison; no earlier years.
- **Ford Part 573 report 25V345** [opened] https://static.nhtsa.gov/odi/rcl/2025/RCLRPT-25V345-6863.pdf
  - Vehicles "did not have the remedy for Safety Recall 23S27 / 23V-380 installed correctly, but were recorded as having the repair successfully completed."
  - "97.8% of the repairs conducted under 23S27 had the correct software installed." Later, an error in the audit tool itself was found; 12 more vehicles had been wrongly closed.
  - So a software re-recall can mean *failed installation*, not *bad software*. Code these separately. One audit creates a cluster, so campaigns are not independent.
- **Not found:** any study, official or academic, comparing how often software and hardware remedies fail; any multi-year re-recall rate; any NHTSA, GAO or OIG estimate of inadequate remedies.
- The DOT Inspector General's 2018 audit (ST2018062) is the likely official source on remedy oversight, but I did not open it.
- NHTSA's 2025 annual recalls report returned 403. Search shows it has a chart of over-the-air remedies; open it by hand before publishing.

**Safe wording:** "We found no earlier published comparison of re-recall rates for software and hardware remedies." Not safe: "first to measure software's share" or "first to count failed recall fixes".

## 2. Evidence for automated driving safety

### RAND 2016 has just been corrected. Cite both
- **Kalra and Paddock, RR-1478 (2016)** [opened] https://www.rand.org/pubs/research_reports/RR1478.html . Benchmark 1.09 deaths per 100 million miles; 95% confidence.

| Question | 2016 | 2026 update |
|---|---|---|
| No failures, show rate at or below human | 275 million | 190 million |
| Estimate rate within 20% | 8.8 billion | 4.3 billion |
| Show 20% better (50% power) | 5 billion | 4.4 billion |
| Show 20% better (80% power) | 11 billion | 8.9 billion |
| Show 50% better (50% / 80% power) | not extracted | 0.7 / 1.2 billion |

- **Morgan, RR-1478-2 (22 Dec 2026)** [opened] https://www.rand.org/pubs/research_reports/RR1478-2.html
  - Says the 2016 report "incorrectly used system-level metrics such as crashes per vehicle miles traveled". It now uses vehicles involved per mile, passenger vehicles only, 2023 data and exact Poisson.
  - New benchmarks per 100 million miles: fatal involvement 1.58; suspected serious injury or worse 9.19; any injury 95.18 reported, 139.97 with 32% underreporting.
  - Core finding "still stands". Do not compare 1.09 with 1.58: different units.

### Waymo's own papers
- **7.1M miles**, Kusano et al. 2024 [opened, final arXiv version] https://arxiv.org/abs/2312.12675
  - Any injury reported: 0.6 v 2.80 per million miles (80% lower). Police-reported: 2.1 v 4.68 (55% lower).
  - Version 1 says 0.41 and 85%, and is still widely quoted: **use the final version**.
  - Any property damage or injury: "inconclusive due to difficulties in estimating a matching human benchmark".
- **25.3M miles**, Di Lillo et al. 2024 [abstract] https://waymo.com/research/do-autonomous-vehicles-outperform-latest-generation-human-driven-vehicles-25-million-miles/
  - Liability claims: property damage 88% lower, bodily injury 92% lower; against 2018-2021 vehicles, 86% and 90%.
- **56.7M miles**, Kusano et al. 2025 [opened] https://arxiv.org/abs/2505.01515

| Outcome | Human | Waymo | Change (95% interval) |
|---|---|---|---|
| Any injury | 4.04 | 0.85 | -79% (-85 to -71) |
| Airbag deployment | 1.69 | 0.32 | -81% (-90 to -69) |
| Serious injury or worse | 0.24 | 0.04 | -85% (-99 to -39) |

  - **Key sensitivity result:** without the dynamic benchmark, the serious-injury reduction "was not statistically significant in Phoenix or San Francisco but was statistically significant in all locations combined". Any-injury and airbag conclusions did not change.
  - Any-injury uses a 33% underreporting correction; airbag and serious injury use none, which the authors call conservative. Time of day is not adjusted in the main result.
- **127M miles** (to Sep 2025): a data hub release, not a paper that I could find. [opened, secondary] https://cleantechnica.com/2025/12/16/waymo-safety-hub-update-features-data-from-127-million-fully-autonomous-miles/ . Percentages not confirmed.
- **220.7M miles**, Swiss Re, Dec 2026, read through Waymo's post [opened, secondary] https://waymo.com/blog/2026/12/swissre220milestudy/ : bodily injury claims 95.2% lower, property damage 93.7% lower.
- **Dynamic benchmark**, Chen et al. 2024 [abstract] https://arxiv.org/abs/2410.08903 : matching where the fleet drives raised the human benchmark by 10-47% in San Francisco and 12-20% in Maricopa; in Los Angeles, from 7% lower to 34% higher.

### Waymo Safety Impact hub [opened] https://waymo.com/safety/impact/
- Now **339.1M miles through September 2026**. Serious injury or worse 95% fewer (71 fewer); airbag 83%; any injury 84%. Our data must state its release.
- Serious injury or worse: Waymo 0.012 per million miles (0.003 to 0.030) v 0.225 (0.218 to 0.233). Derived: about 4 events.
- Definition: any person with police code A ("incapacitating") or K (killed), from police reports. It counts vehicles in crashes, regardless of fault. Only crashes where the Waymo vehicle was contacted are compared.
- Benchmarks: same counties, passenger vehicles, surface streets, reweighted by where Waymo drives ("dynamic"). Any-injury is raised for 32% underreporting; the other two use observed crashes.
- **Fatal:** "Currently, there is not enough Waymo VMT to detect statistical significance ... therefore we do not separate out that fatalities-only category".
- **Software versions:** results pool all miles; splitting "reduces the statistical power". Confidence in new releases rests on the Safety Framework and Safety Case, not on this data.
- Data files needed to rebuild the benchmark are public.

### Independent work
- **IIHS, Teoh et al. 2026** [opened: news page, not paper] https://www.iihs.org/news/detail/waymos-driverless-cars-crash-less-often-than-people
  - About 50M miles, 2021-2024: police-reportable crash involvement 68% lower overall; Phoenix 76% lower, Los Angeles 71%, San Francisco 35%, Austin 4% *higher* (small sample). Injury crashes 81% lower.
- **Jang, arXiv 2610.42121 (Nov 2026)** [abstract, parts read] https://arxiv.org/abs/2610.42121
  - Compares crash mix, not rates. An empty-vehicle effect "accounts for about 42% of the apparent ADS-human severity gap" (any-injury share).
- **Koopman, 26 Sep 2026** (essay) [parts read] https://avsafety.substack.com/p/a-guide-to-the-limitations-of-robotaxi
  - "any analysis of total crashes per mile that is not grouped by software version is statistically questionable, or even invalid". Also: combined killed-and-serious figures say nothing specific about deaths.
- Cummings 2024 ("Assessing readiness of self-driving vehicles"): **not opened**. Known only from Waymo's rebuttal in the 7.1M paper, which says it compared all reported contacts with police-reported human crashes and mixed supervised and driverless miles.

### Re-approval after updates
- **UN Regulation 156** [opened, EU Official Journal] https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:42021X0388
  - 7.1.1.8 requires "A process to assess, identify and record whether a software update will affect any type approved systems."
  - 7.2.1.2.1: the software identification number "shall be updated if it leads to a type approval extension or to a new type approval."
  - 8.1: modifications affecting technical performance and/or documentation must be notified; the authority may accept them or require a further test report.
  - So the maker assesses every update; re-approval is conditional, not automatic.
- UN R157, UK and US rules: **not opened**. Make no claim.

## 3. RoboArena

### Original paper [opened] https://arxiv.org/abs/2506.18123
- 612 pairwise comparisons, 7 policies, 7 institutions; 4,284 rollouts in all, because evaluators also scored the other five policies on each task to build an "oracle" ranking.
- Ranking: Bradley-Terry extended with task difficulty and policy-by-task effects. Pearson correlation with the oracle: conventional 0.69; Elo 0.90, Bradley-Terry 0.97, task-aware 0.98, mean progress 0.98. Read off the figure: four of the seven policies score about 42-47 and one about 8, so one weak policy may drive much of the correlation (my inference).
- Trials: "converges to high-quality rankings within just 100 pairwise comparisons". That is agreement with the oracle overall, *not* the number needed to separate two close policies.
- Preference v partial success: they disagreed in **11%** of A/B evaluations. "Complementary, and should both be reported."
- No ranking by institution seen.

### Direct precedent on the public data
- **Bakshi and Bose, "Judging the Robot Arena", arXiv 2612.02846 (1 Dec 2026)** [opened] https://arxiv.org/abs/2612.02846
  - Release of 17 July 2026: 3,884 sessions (3,879 usable), 20 policies, 9 with at least 100 sessions; 3,137 decisive votes; 14% ties. **One site supplies 59% of leaderboard votes.**
  - **Fragility already done:** first place changes after removing 39 votes (1.2%); "Ranks 5 and 6 swap after removing a single vote"; three of eight neighbouring pairs swap after 16 or fewer. Bootstrap rankings average Kendall's tau 0.91 with the original.
  - Evaluators' partial-success scores pick the same winner in **99.7% of decisive sessions**. This differs from the 11% above: different release, and ties are excluded here. Explain this if we report agreement.
  - By site: tests whether the *AI judge's* agreement with people holds without each large site (tau 0.72 to 0.78). It does not report whether *human* rankings agree between sites.
- arXiv and web searches found no other statistical re-analysis.

**Still apparently open:** human ranking agreement between sites; sessions needed to separate each neighbouring pair at stated power; the effect of clustering by site on ranking intervals.

## Not opened or failed
NHTSA 2025 annual report (403), OIG 2018 audit, Michigan Technology Law Review 2021 (403), Cummings 2024, full IIHS and Swiss Re studies, original DeMayo and Recall Masters reports, UN R157, UK and US approval rules. About 40 pages were fetched, above the suggested 25.
