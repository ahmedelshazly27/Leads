import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      { source: "/services/robot-health-monitoring", destination: "/services/machine-health-monitoring", permanent: true },
      // The three job ads are gone; old links land on the open role.
      { source: "/careers/:slug", destination: "/careers", permanent: false },
      // The first set of posts was replaced; each old address goes to the closest new article.
      { source: "/insights/why-physical-ai-needs-regression-testing", destination: "/insights/recall-recurrence-software-hardware", permanent: false },
      { source: "/insights/from-vibration-to-verdict", destination: "/insights/constant-channel-scaling-anomaly-detection", permanent: false },
      { source: "/insights/one-workflow-one-robot", destination: "/insights/between-laboratory-agreement-robot-evaluation", permanent: false },
      { source: "/insights/reproducing-a-regression-on-the-robot", destination: "/insights/temporal-confounding-hydraulic-benchmark", permanent: false },
      { source: "/insights/evidence-that-survives-a-model-update", destination: "/insights/statistical-power-driverless-safety-record", permanent: false },
      { source: "/insights/testing-where-the-robots-are", destination: "/insights", permanent: false },
    ];
  },
};

export default nextConfig;
