import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "rickandmortyapi.com", pathname: "/api/character/avatar/**" },
    ],
  },
};

export default nextConfig;
