import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const requireUseFormRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require useForm from react-hook-form in client components that render <form onSubmit={...}>.",
    },
    schema: [],
    messages: {
      missingUseForm:
        'Client components with <form onSubmit={...}> must import and use useForm from "react-hook-form" with zodResolver.',
    },
  },
  create(context) {
    let isClientFile = false;
    let importsUseForm = false;
    const offendingForms = [];

    return {
      Program(node) {
        const first = node.body[0];
        if (
          first &&
          first.type === "ExpressionStatement" &&
          first.directive === "use client"
        ) {
          isClientFile = true;
        }
      },
      ImportDeclaration(node) {
        if (node.source.value !== "react-hook-form") return;
        for (const specifier of node.specifiers) {
          if (
            specifier.type === "ImportSpecifier" &&
            specifier.imported.type === "Identifier" &&
            specifier.imported.name === "useForm"
          ) {
            importsUseForm = true;
          }
        }
      },
      JSXOpeningElement(node) {
        if (
          node.name.type !== "JSXIdentifier" ||
          node.name.name !== "form"
        ) {
          return;
        }
        const hasOnSubmit = node.attributes.some(
          (attr) =>
            attr.type === "JSXAttribute" &&
            attr.name.type === "JSXIdentifier" &&
            attr.name.name === "onSubmit",
        );
        if (hasOnSubmit) {
          offendingForms.push(node);
        }
      },
      "Program:exit"() {
        if (!isClientFile || importsUseForm || offendingForms.length === 0) {
          return;
        }
        for (const formNode of offendingForms) {
          context.report({
            node: formNode,
            messageId: "missingUseForm",
          });
        }
      },
    };
  },
};

const customPlugin = {
  rules: {
    "require-use-form": requireUseFormRule,
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Global anti-slop guardrails for application code
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: {
      custom: customPlugin,
    },
    rules: {
      "no-console": ["error", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-explicit-any": "error",
      "custom/require-use-form": "error",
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
