import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      { source: "/services/robot-health-monitoring", destination: "/services/machine-health-monitoring", permanent: true },
      // The three job ads are gone; old links land on the open role.
      { source: "/careers/:slug", destination: "/careers", permanent: false },
    ];
  },
};

export default nextConfig;
