import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT_DIR = process.cwd();
const FEATURES_DIR = path.join(ROOT_DIR, "src", "features");

const PUBLIC_ACTION_ALLOWLIST = new Set([
  "auth-portal.actions.ts",
  "auth-sign-up.actions.ts",
]);

const AUTH_GUARD_PATTERN =
  /\b(requirePermission|requireAnyPermission|requireSession|getCurrentUserAccess|getSession|auth\.api\.getSession|requireAuthenticatedUser)\b/;

function collectFiles(dir: string, predicate: (filePath: string) => boolean): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath, predicate));
    } else if (entry.isFile() && predicate(fullPath)) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("Architecture guardrails", () => {
  const actionFiles = collectFiles(FEATURES_DIR, (filePath) =>
    filePath.endsWith(".actions.ts"),
  );

  it("finds Server Action files under src/features", () => {
    expect(actionFiles.length).toBeGreaterThan(0);
  });

  it('requires every *.actions.ts file to start with "use server"', () => {
    const missingDirective: string[] = [];

    for (const filePath of actionFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      if (!/^\s*["']use server["'];?/.test(content)) {
        missingDirective.push(path.relative(ROOT_DIR, filePath));
      }
    }

    expect(missingDirective).toEqual([]);
  });

  it("requires non-public Server Action files to call an auth or permission guard", () => {
    const missingGuard: string[] = [];

    for (const filePath of actionFiles) {
      const fileName = path.basename(filePath);
      if (PUBLIC_ACTION_ALLOWLIST.has(fileName)) {
        continue;
      }

      const content = fs.readFileSync(filePath, "utf8");
      if (!AUTH_GUARD_PATTERN.test(content)) {
        missingGuard.push(path.relative(ROOT_DIR, filePath));
      }
    }

    expect(missingGuard).toEqual([]);
  });

  it("lists every src/features/* folder in docs/PRODUCT_MAP.md", () => {
    const productMapPath = path.join(ROOT_DIR, "docs", "PRODUCT_MAP.md");
    expect(fs.existsSync(productMapPath)).toBe(true);

    const productMap = fs.readFileSync(productMapPath, "utf8");
    const featureFolders = fs
      .readdirSync(FEATURES_DIR, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);

    const unlisted = featureFolders.filter(
      (folder) => !productMap.includes(`\`${folder}\``),
    );

    expect(unlisted).toEqual([]);
  });
});
