import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import boundaries from "eslint-plugin-boundaries";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [{
  ignores: ["node_modules/**", ".next/**", "out/**", "build/**", "next-env.d.ts"]
}, ...compat.extends("next/core-web-vitals", "next/typescript"), {
  ignores: [
    "node_modules/**",
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/components/ui/**/*",
  ],
  plugins: {
    boundaries,
  },
  settings: {
    "boundaries/include": ["src/**/*"],
    "boundaries/elements": [
      {
        mode: "full",
        type: "shared",
        pattern: [
          "src/components/**/*",
          "src/hooks/**/*",
          "src/lib/**/*",
          "src/types/**/*",
          "src/env.ts",
          "src/prisma.gen/**/*",
          "src/services/**/*",
          "src/shared/**/*",
        ],
      },
      {
        mode: "full",
        type: "feature",
        capture: ["featureName"],
        pattern: ["src/features/*/**/*"],
      },
      {
        mode: "full",
        type: "app",
        capture: ["_", "fileName"],
        pattern: ["src/app/**/*"],
      },
      {
        mode: "full",
        type: "neverImport",
        pattern: ["src/**/*"],
      },
    ],
  },
  rules: {
    // TypeScript rules - disallow any, as, and !
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-non-null-assertion": "error",
    "@typescript-eslint/consistent-type-assertions": [
      "error",
      {
        assertionStyle: "never",
      },
    ],
    // Async/Promise rules
    "no-async-promise-executor": "error",
    "no-await-in-loop": "warn",
    "no-promise-executor-return": "error",
    "require-atomic-updates": "error",
    "max-nested-callbacks": ["warn", 3],
    "no-return-await": "warn",
    "prefer-promise-reject-errors": "error",
    // Boundaries rules
    "boundaries/no-unknown": ["error"],
    "boundaries/no-unknown-files": ["error"],
    "boundaries/element-types": [
      "error",
      {
        default: "disallow",
        rules: [
          {
            from: ["shared"],
            allow: ["shared", "feature"],
          },
          {
            from: ["feature"],
            allow: [
              "shared",
              ["feature", { featureName: "${from.featureName}" }],
            ],
          },
          {
            from: ["app", "neverImport"],
            allow: ["shared", "feature"],
          },
          {
            from: ["app"],
            allow: [["app", { fileName: "*.css" }]],
          },
        ],
      },
    ],
  },
}];

export default eslintConfig;
