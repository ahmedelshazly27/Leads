import type { Post } from "./types";

export const search: Post = {
  slug: "corner-where-it-fails",
  type: "Experiment",
  date: "December 30, 2026",
  title: "The corner where it fails",
  excerpt:
    "A guided search found almost four times as many failures as random testing with the same number of runs. It also gave a worse estimate of how often the robot fails, which is a reason to keep the two jobs apart.",
  img: "/sites/flexilab/img/insights/search.webp",
  alt: "Thousands of simulated target positions, with every failure clustered in one corner",
  caption: "Each dot is a target the arm had to reach. The circles are the failures from 40,000 runs.",
  body: [
    { kind: "p", text: "The controller in this experiment is good. It moves a simulated arm to a target, and across 150,000 random situations it failed 96 times, which is about once in 1,560 runs. If you gave it a thousand random trials there is roughly an even chance you would see no failure at all, and you might reasonably call it finished." },
    { kind: "p", text: "The failures are anything but random, though. Almost all of them happen when the target is low and the arm is nearly stretched out, with a light load and a joint that has started to wear. That is one corner of a space with six dimensions, and we wanted to see how quickly a search could find it without being told." },
    { kind: "h", text: "Letting the misses steer" },
    { kind: "p", text: "We used the cross-entropy method, which is simple enough to describe in a sentence. Run some random situations, keep the ones that came closest to failing, draw new situations around those, and repeat. The controller never has to fail for this to work, because a near miss already shows which direction is worse." },
    { kind: "p", text: "Each search got 1,000 runs, 600 to look around and 400 to concentrate on what it had found. We repeated the whole thing 100 times and compared it with 1,000 random runs." },
    {
      kind: "table",
      title: "A budget of 1,000 runs, repeated 100 times",
      head: ["", "Random", "Guided"],
      rows: [
        ["Failures found, on average", "0.6", "2.4"],
        ["Attempts that found no failure", "52%", "26%"],
        ["Typical error of the estimated failure rate (root mean square)", "0.08 points", "0.16 points"],
      ],
    },
    { kind: "p", text: "The search does its first job. It finds about four times as many failures, and it comes back empty half as often. The last row is where it gets interesting." },
    { kind: "h", text: "The price of looking there" },
    { kind: "p", text: "Of the runs in the concentrated stage, 0.49% failed. The true rate is 0.064%, so reading the search result as a failure rate overstates it almost eight times. That is expected, since we went looking in the bad corner, and there is a standard correction. Each failure is weighted by how likely that situation was under normal use, compared with how likely the search was to pick it." },
    {
      kind: "formula",
      text: "p̂ = (1 / N) · Σ failed(xᵢ) · p(xᵢ) / q(xᵢ)",
      note: "p is how often a situation occurs in normal use, q is how often the search picked it. On average the estimate is right, as long as q never rules out a place where failures happen.",
    },
    { kind: "p", text: "The correction is right on average, and averaged over our 100 repeats it came out at 0.077%, close to the truth. Any single search was another matter. The typical error was twice that of plain random testing, and the 95% interval we calculated around each estimate contained the true rate in only 53 of the 100 repeats. A handful of failures carry large and uneven weights, so one lucky or unlucky hit moves the whole number, and an interval that promises 95% and delivers 53% is worse than having none." },
    { kind: "h", text: "Two jobs, two budgets" },
    { kind: "p", text: "We came away thinking of these as separate tools. A guided search is for engineers who want something to fix, and its output is a list of situations. A failure rate is for whoever has to decide about a release, and it needs situations drawn the way the real world draws them. Every failure the search finds is still worth keeping, because it can be replayed on each new version from then on, and that gives a permanent test at almost no cost." },
    { kind: "h", text: "Where we might be wrong" },
    { kind: "p", text: "Our result depends on the budget and on how rare the failure is. [O'Kelly and colleagues](https://arxiv.org/abs/1811.00145) tested the same family of methods on simulated driving and found 2 to 20 times as many rare events as random sampling, with the advantage growing as events got rarer. With more runs, or a search that moves towards the failures in smaller steps, the estimate should improve. We also gave the search a space of six numbers, and a kitchen or a warehouse has far more ways to be difficult." },
    { kind: "p", text: "The part we find hardest is outside the mathematics. The correction needs p, the honest frequency of each situation in normal use, and for most machines nobody has written it down. We can tell you where this arm fails, and we could only tell you how often because we decided ourselves what its days look like." },
  ],
  sources: [
    { label: "O'Kelly et al., Scalable End-to-End Autonomous Vehicle Testing via Rare-event Simulation (2018)", href: "https://arxiv.org/abs/1811.00145" },
    { label: "Corso et al., A Survey of Algorithms for Black-Box Safety Validation of Cyber-Physical Systems (2020)", href: "https://arxiv.org/abs/2005.02979" },
    { label: "Lee et al., Adaptive Stress Testing: Finding Likely Failure Events with Reinforcement Learning (2018)", href: "https://arxiv.org/abs/1811.02188" },
  ],
  code: ["arm.py", "train.py", "policy.py", "search.py"],
};
