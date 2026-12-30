import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      { source: "/services/robot-health-monitoring", destination: "/services/machine-health-monitoring", permanent: true },
      // The three job ads are gone; old links land on the open role.
      { source: "/careers/:slug", destination: "/careers", permanent: false },
      // The first set of posts was replaced; each old address goes to the closest new article.
      { source: "/insights/why-physical-ai-needs-regression-testing", destination: "/insights/nine-out-of-ten", permanent: false },
      { source: "/insights/from-vibration-to-verdict", destination: "/insights/bearing-model-never-met", permanent: false },
      { source: "/insights/one-workflow-one-robot", destination: "/insights/model-or-machine", permanent: false },
      { source: "/insights/reproducing-a-regression-on-the-robot", destination: "/insights/corner-where-it-fails", permanent: false },
      { source: "/insights/evidence-that-survives-a-model-update", destination: "/insights/nine-out-of-ten", permanent: false },
      { source: "/insights/testing-where-the-robots-are", destination: "/insights", permanent: false },
    ];
  },
};

export default nextConfig;
