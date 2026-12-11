import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Pages link with plain <a> on purpose: each page imports its own global CSS, and a full
    // page load keeps one page's body/:root styles from leaking into the next (see app/layout.tsx).
    rules: { "@next/next/no-html-link-for-pages": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Original PHP app, kept only for side-by-side comparison until the migration is verified.
    "legacy/**",
  ]),
]);

export default eslintConfig;
