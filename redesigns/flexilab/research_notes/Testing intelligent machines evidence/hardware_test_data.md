# Hardware test data: evidence collected before the change of focus

Status: 30 Dec 2026. Work on this part was stopped by the coordinator. All items below were opened at source unless marked.

## Cases where test evidence existed but was discounted, not passed on, or not comparable

### Takeaway
In each case a measurement existed. What failed was the link between the measurement, its context and the person deciding.

### Cited Findings
- **Hubble mirror (NASA, Nov 1990).** Two auxiliary tests "clearly showed the error"; "Both indicators of error were discounted at the time as being themselves flawed." Error 0.4 wave rms, "ten times larger than the specified tolerance"; cause a 1.3 mm lens spacing error. NASA and review groups "were unaware that discrepant data existed". A re-analysis put the discounted devices at 0.02 and 0.14 wave rms, good enough to see it. "Key decisions, test results, and changes in plans and procedures must be adequately documented. In preparing such documentation, individuals are forced to review and explain inconsistencies in the test data." — [Hubble Optical Systems Failure Report, NASA-TM-103443](https://ntrs.nasa.gov/api/citations/19910003124/downloads/19910003124.pdf)
- **Macondo cement (National Commission, Jan 2011, pp. 101–102, 117–118, 123).** The 8 March 2010 lab report to BP held one foam stability result: "To the trained eye, that test showed that the February foam slurry design was unstable. Gagliano did not comment on the evidence ... and there is no evidence that BP examined the foam stability data in the report at all." An earlier, worse February result appears never to have been reported, and the Commission does not believe the first April failure was. If the final result came late, cement was pumped "when all available test data showed the cement would be, in fact, unstable." Halliburton disputed the conclusions. — [Commission report](https://www.govinfo.gov/content/pkg/GPO-OILCOMMISSION/pdf/GPO-OILCOMMISSION.pdf)
- **Boeing 787 battery (NTSB AIR-14/01, 21 Nov 2014).** Predicted cell venting: "about 1 in 10 million flight hours". Two events occurred with the fleet at "less than 52,000 flight hours". The no-propagation assumption rested on a "single 2006 nail penetration test", on a preproduction battery, not at maximum temperature, without repeats. Other tests were said to exist, "but no documentation of those tests and their results was available for the NTSB's review" (footnote 135). Finding 9: "Unclear traceability among the individual special conditions, safety assessment assumptions and rationale, requirements, and proposed methods of compliance ... likely contributed" to the missed test. — [NTSB report](https://www.ntsb.gov/investigations/AccidentReports/Reports/AIR1401.pdf)
- **Columbia (CAIB, Aug 2003).** Finding F6.3-10: the damage assessment used "an impact simulation that was well outside Crater's test database"; debris was "at maximum 640 times larger in volume" than calibration pieces (Board's best estimate: 400 times). The model predicted penetration and engineers discounted it. — [CAIB Vol. I, sec. 6.3](https://ntrs.nasa.gov/api/citations/20030066167/downloads/20030066167.pdf)
- **GM ignition switch (House hearing, 18 Jun 2014).** A 2006 switch change kept the old part number. Anton Valukas testified that people asked four times whether something had changed, "and he said no, and that is one of the reasons why this took a decade." — [Hearing record](https://www.govinfo.gov/content/pkg/CHRG-113hhrg91734/html/CHRG-113hhrg91734.htm). The Valukas report itself was not opened.
- **Re-use at NASA (OIG IG-12-012, 6 Mar 2012).** Of 28 project managers surveyed, 16 (57%) used the lessons-learned database and 12 (43%) contributed; only 6 called it useful. — [NASA OIG](https://oig.nasa.gov/wp-content/uploads/2024/02/IG-12-012.pdf)

### Inferences
- Evidence cuts both ways: at Hubble and Columbia the data were available and people judged them away. Better storage alone would not have been enough.

## Time spent and bench utilisation

### Cited Findings
- 78 design engineers, prompted hourly for 20 working days: information behaviours took 55.75% of working time **in total**. This is not search time alone. — [Robinson 2010, JASIST 61(4), abstract](https://ideas.repec.org/a/bla/jamist/v61y2010i4p640-658.html) [abstract; an erratum exists and was not read]
- A Chalmers thesis (2016) names unplanned maintenance stops as one cause of low test-cell utilisation, without a percentage. — [Furborg](https://publications.lib.chalmers.se/records/fulltext/238486/238486.pdf)

### Gaps
- No credible measured bench-utilisation percentage found. No independent survey of test engineers' data-preparation time found. Avoid the common "50% of time" vendor claims.

## Open standards

### Cited Findings
- **ASAM ODS:** storage and retrieval of test data; current page version dated 26 Jan 2026 (6.2.1 per search index of the page). — [ASAM ODS](https://www.asam.net/standards/detail/ods/)
- **ASAM MDF 4.3.0**, 23 Sep 2025: binary file format for measurement data; backward compatible. — [ASAM MDF](https://www.asam.net/standards/detail/mdf/)
- **ASAM XIL 3.0.0**, 30 Sep 2024: API between test automation tools and benches (MIL, SIL, HIL); "not backward compatible to previous versions". — [ASAM XIL](https://www.asam.net/standards/detail/xil/)
- **FMI 3.0.2:** container and interface for exchanging dynamic simulation models; "supported by 290+ tools and maintained as a Modelica Association Project". — [FMI](https://fmi-standard.org/)

### Gaps
- OPC UA (OPC Foundation): current version not verified.
