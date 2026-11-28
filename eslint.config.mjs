import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Three.js scene graphs are mutated imperatively inside useFrame by design.
    files: ["src/components/three/**"],
    rules: { "react-hooks/immutability": "off" },
  },
  {
    // Mount-time reads of browser-only state (session, media queries, storage).
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  {
    // Admin previews arbitrary uploaded images; optimisation not needed there.
    files: ["src/app/admin/**"],
    rules: { "@next/next/no-img-element": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
