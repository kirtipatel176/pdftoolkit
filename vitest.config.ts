import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    include: [
      "tests/unit/**/*.test.ts",
      "tests/integration/**/*.test.ts",
      "tests/security/**/*.test.ts",
      "tests/performance/**/*.test.ts",
    ],
  },
  resolve: {
    alias: {
      "@pdftoolkit/types": path.resolve(__dirname, "packages/types/src/index.ts"),
      "@pdftoolkit/config": path.resolve(__dirname, "packages/config/src/index.ts"),
      "@pdftoolkit/tool-registry": path.resolve(
        __dirname,
        "packages/tool-registry/src/index.ts"
      ),
      "@pdftoolkit/advertisement-manager": path.resolve(
        __dirname,
        "packages/advertisement-manager/src/index.ts"
      ),
      "@pdftoolkit/analytics": path.resolve(
        __dirname,
        "packages/analytics/src/index.ts"
      ),
      "@pdftoolkit/seo": path.resolve(__dirname, "packages/seo/src/index.ts"),
      "@pdftoolkit/validation-engine": path.resolve(
        __dirname,
        "packages/validation-engine/src/index.ts"
      ),
      "@pdftoolkit/security-engine": path.resolve(
        __dirname,
        "packages/security-engine/src/index.ts"
      ),
      "@pdftoolkit/worker-manager": path.resolve(
        __dirname,
        "packages/worker-manager/src/index.ts"
      ),
      "@pdftoolkit/cleanup-manager": path.resolve(
        __dirname,
        "packages/cleanup-manager/src/index.ts"
      ),
      "@pdftoolkit/download-manager": path.resolve(
        __dirname,
        "packages/download-manager/src/index.ts"
      ),
      "@pdftoolkit/pdf-engine": path.resolve(
        __dirname,
        "packages/pdf-engine/src/index.ts"
      ),
      "@pdftoolkit/image-engine": path.resolve(
        __dirname,
        "packages/image-engine/src/index.ts"
      ),
      "@pdftoolkit/ui": path.resolve(__dirname, "packages/ui/src/index.ts"),
      "@pdftoolkit/utils": path.resolve(__dirname, "packages/utils/src/index.ts"),
      "pdf-lib": path.resolve(
        __dirname,
        "packages/pdf-engine/node_modules/pdf-lib"
      ),
      fflate: path.resolve(
        __dirname,
        "packages/pdf-engine/node_modules/fflate"
      ),
    },
  },
});
