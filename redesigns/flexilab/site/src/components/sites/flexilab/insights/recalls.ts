import type { Post } from "./types";

export const recalls: Post = {
  slug: "repair-recalled-twice",
  type: "Analysis",
  date: "December 30, 2026",
  title: "The repair that had to be recalled",
  excerpt:
    "We followed 7,472 US vehicle recalls for three years each to see how often the repair itself had to be recalled. Repairs that involve software come back more often than repairs that only change parts, and the largest cluster traces back to updates that were not carried out correctly.",
  img: "/sites/flexilab/img/insights/recalls.webp",
  alt: "One tick for each recall whose repair was itself recalled within three years, by filing date, with software repairs highlighted",
  caption: "The 123 recalls in our sample whose repair was recalled again, by filing date. Coral marks repairs that involve software.",
  body: [
    { kind: "p", text: "In 2022 Ford recalled a group of vans because the controls for heating and defrosting could stop working, and the repair was a software update. In 2025 some of the same vans were recalled again, because they had been repaired incorrectly the first time. The second repair was the software update from the first." },
    { kind: "p", text: "Anyone who ships software into a machine will recognise the situation, and we wanted to know how common it is. Recalls are a good place to look, because American law makes manufacturers describe every defect and every repair in public. The share of recalls fixed with software has been counted before, most recently by [Zilocar](https://zilocar.com/vehicle-news/software-recall-share-automakers-nhtsa-data-vin-check-2026). What we could not find was a comparison of how well software and hardware repairs hold up afterwards." },
    { kind: "h", text: "How we counted" },
    { kind: "p", text: "We used the national recall file and kept all vehicle recalls filed from 2015 to 2023, so that nearly every one could be followed for three years. A script sorted each repair by its own wording into parts only, software only, or both, and set aside the ones it could not classify. We then searched later recalls for any mention of an earlier one, read the candidates by hand, and counted a repeat only when vehicles already handled under the first recall had to come back." },
    { kind: "p", text: "Reading them by hand changed the answer. Our first search missed a whole family of recalls worded as \"previously repaired incorrectly\", and many of those turned out to concern software. We also noted a cause for each repeat, separating repairs that were done as instructed and still fell short from repairs that were done wrong." },
    {
      kind: "bars",
      title: "Recalls whose repair was recalled again within three years",
      note: "US vehicle recalls filed 2015 to 2023. 95% intervals: 0.9 to 1.4, 3.5 to 7.1 and 5.0 to 12.9.",
      unit: "%",
      max: 10,
      rows: [
        { label: "Parts only, 74 of 6,644", value: 1.1 },
        { label: "Software only, 31 of 612", value: 5.1, accent: true },
        { label: "Software and parts, 18 of 216", value: 8.3, accent: true },
      ],
    },
    { kind: "p", text: "Part of that gap has nothing to do with software. Software recalls cover more vehicles and are more recent, and both make a follow-up more likely. After adjusting for size and year, the odds of a repeat are still about three times higher when software is involved (3.1, with an interval from 1.4 to 6.6)." },
    { kind: "h", text: "One company checked its own work" },
    { kind: "p", text: "Of the 31 software repairs that came back, 16 came back because the update was recorded as done but had been done incorrectly, and 14 of those 16 belong to Ford. That says less about Ford than it seems to. In 2025 the company filed a run of recalls for its own earlier repairs, and [one of the reports](https://static.nhtsa.gov/odi/rcl/2025/RCLRPT-25V345-6863.pdf) explains that 97.8% of one group of repairs had the correct software installed, which is a number you only have if you went and checked." },
    {
      kind: "table",
      title: "The same comparison under stricter conditions",
      head: ["Sample", "Parts only", "Software only", "Software and parts", "Adjusted odds ratio"],
      rows: [
        ["All recalls", "1.1%", "5.1%", "8.3%", "3.1 (1.4 to 6.6)"],
        ["Without Ford", "1.0%", "2.0%", "7.4%", "2.0 (1.04 to 3.8)"],
        ["10,000 vehicles or more", "3.6%", "8.5%", "16.0%", "2.6 (1.2 to 5.5)"],
      ],
    },
    { kind: "p", text: "Taking Ford out leaves a smaller gap that only just clears chance, and most of what remains sits in repairs that mix software with parts. Software on its own drops to 2.0%, against 1.0% for parts, and on 11 cases we would not build an argument on that pair alone. The mixed repairs are the steadier finding. They are often software written to watch for, or work around, a physical fault, such as an engine controller taught to detect a leaking fuel injector." },
    { kind: "h", text: "Where we might be wrong" },
    { kind: "p", text: "A repeat recall is a sign of a problem and also a sign that someone looked. Software leaves a version number behind, so a wrong installation can be found from a desk, while a badly torqued bolt may never be noticed. Some of the difference we measured could be a difference in what gets caught, and this file cannot settle it." },
    { kind: "p", text: "The classification rests on short summaries written by manufacturers, and one repair described as a new part can include new software inside it. Repeats that never mention the earlier recall number are invisible to us. We assigned the causes ourselves, so the list of all 123 is in the download for anyone who wants to disagree with a line." },
    { kind: "h", text: "What the record leaves open" },
    { kind: "p", text: "Two questions hide inside the word \"fixed\": whether the change works, and whether it is on the machine. Testing before release answers the first, and in this data the second went wrong often enough to matter. Most fleets can say which version they shipped last month, and we would like to know how many could say, for every machine, which version is running tonight." },
  ],
  sources: [
    { label: "National Highway Traffic Safety Administration, recall file from 2010 (downloaded December 2026)", href: "https://static.nhtsa.gov/odi/ffdd/rcl/FLAT_RCL_POST_2010.zip" },
    { label: "Ford, report for recall 25V345", href: "https://static.nhtsa.gov/odi/rcl/2025/RCLRPT-25V345-6863.pdf" },
    { label: "Tacit AI, When the recall fix fails (2026), an earlier hand count for the year 2026", href: "https://tacitx.ai/blog/recall-remedy-failures-2026/" },
    { label: "Zilocar, share of recalls fixed by software, 2010 to 2026", href: "https://zilocar.com/vehicle-news/software-recall-share-automakers-nhtsa-data-vin-check-2026" },
  ],
  code: ["recalls.py", "repeat_recalls.csv"],
};
