import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/employees",
        destination: "http://127.0.0.1:8000/api/employees",
      },
      {
        source: "/api/employees/:id",
        destination: "http://127.0.0.1:8000/api/employees/:id",
      },
    ];
  },

  reactCompiler: true,
};

export default nextConfig;
