import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Global anti-slop guardrails for application code
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-console": ["error", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  // Lock icon library to react-icons/lu outside generated shadcn/ui primitives
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "lucide-react",
              message:
                "Use react-icons/lu instead of lucide-react outside src/components/ui/.",
            },
          ],
        },
      ],
    },
  },
  // Keep src/components/shared/ strictly domain-free
  {
    files: ["src/components/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "lucide-react",
              message:
                "Use react-icons/lu instead of lucide-react outside src/components/ui/.",
            },
            {
              name: "@prisma/client",
              message: "UI components must not import Prisma directly.",
            },
            {
              name: "@/lib/prisma",
              message: "UI components must not import Prisma directly.",
            },
          ],
          patterns: [
            {
              group: ["@/features/*"],
              message:
                "src/components/shared/ must stay domain-free. Move domain UI into src/features/<domain>/components/.",
            },
          ],
        },
      ],
    },
  },
  // Block direct Prisma imports inside UI components
  {
    files: [
      "src/components/**/*.{ts,tsx}",
      "src/features/**/components/**/*.{ts,tsx}",
    ],
    ignores: ["src/components/shared/**", "src/components/ui/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "lucide-react",
              message:
                "Use react-icons/lu instead of lucide-react outside src/components/ui/.",
            },
            {
              name: "@prisma/client",
              message: "UI components must not import Prisma directly.",
            },
            {
              name: "@/lib/prisma",
              message: "UI components must not import Prisma directly.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
