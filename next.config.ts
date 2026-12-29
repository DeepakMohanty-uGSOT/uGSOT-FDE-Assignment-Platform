import type { NextConfig } from "next";
import pyodidePackage from "pyodide/package.json";

const nextConfig: NextConfig = {
  // Inlined at build time so the worker and the copied assets always agree.
  env: { NEXT_PUBLIC_PYODIDE_VERSION: pyodidePackage.version },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      {
        // The path contains the runtime version, so it never changes in place.
        source: "/pyodide/:version/:file*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
