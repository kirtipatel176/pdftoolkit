import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  transpilePackages: [
    "@pdftoolkit/types",
    "@pdftoolkit/config",
    "@pdftoolkit/tool-registry",
    "@pdftoolkit/advertisement-manager",
    "@pdftoolkit/analytics",
    "@pdftoolkit/seo",
    "@pdftoolkit/validation-engine",
    "@pdftoolkit/security-engine",
    "@pdftoolkit/worker-manager",
    "@pdftoolkit/cleanup-manager",
    "@pdftoolkit/download-manager",
    "@pdftoolkit/image-engine",
    "@pdftoolkit/pdf-engine",
    "@pdftoolkit/ui",
    "@pdftoolkit/utils",
  ],
};

export default nextConfig;
