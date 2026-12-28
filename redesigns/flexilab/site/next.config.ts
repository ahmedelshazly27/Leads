import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      { source: "/services/robot-health-monitoring", destination: "/services/machine-health-monitoring", permanent: true },
      { source: "/careers/robotics-test-engineer", destination: "/careers/test-automation-engineer", permanent: true },
    ];
  },
};

export default nextConfig;
