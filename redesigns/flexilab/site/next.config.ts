import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      { source: "/services/robot-health-monitoring", destination: "/services/machine-health-monitoring", permanent: true },
      // The three job ads are gone; old links land on the open role.
      { source: "/careers/:slug", destination: "/careers", permanent: false },
      // The first set of posts was replaced; each old address goes to the closest new article.
      { source: "/insights/why-physical-ai-needs-regression-testing", destination: "/insights/repair-recalled-twice", permanent: false },
      { source: "/insights/from-vibration-to-verdict", destination: "/insights/three-switches-that-never-moved", permanent: false },
      { source: "/insights/one-workflow-one-robot", destination: "/insights/seven-laboratories-three-winners", permanent: false },
      { source: "/insights/reproducing-a-regression-on-the-robot", destination: "/insights/the-row-number-test", permanent: false },
      { source: "/insights/evidence-that-survives-a-model-update", destination: "/insights/what-339-million-miles-prove", permanent: false },
      { source: "/insights/testing-where-the-robots-are", destination: "/insights", permanent: false },
    ];
  },
};

export default nextConfig;
