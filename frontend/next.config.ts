import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Allows Next.js HMR/dev server to connect cross-origin (e.g. from local IP or hostname).
  // Cross-origin warnings occur in development because Next.js actively protects against
  // unwanted/malicious hot-module-replacement (HMR) websocket connections from outside networks.
  // By explicitly providing allowedDevOrigins, we permit safe local IPs to connect to the dev server.
  allowedDevOrigins: [
    "http://localhost:3000",
    "http://192.168.0.175:3000"
  ],
};

export default nextConfig;
