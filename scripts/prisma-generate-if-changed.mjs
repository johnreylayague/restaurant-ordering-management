import { execSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const schemaPath = path.join(rootDir, "prisma", "schema.prisma");
const generatedClientDir = path.join(rootDir, "node_modules", ".prisma", "client");
const generatedClientEntry = path.join(generatedClientDir, "index.js");
const hashFilePath = path.join(generatedClientDir, ".schema-hash");

const schemaContent = fs.readFileSync(schemaPath, "utf8");
const currentHash = crypto.createHash("sha256").update(schemaContent).digest("hex");

const hasGeneratedClient = fs.existsSync(generatedClientEntry);
const previousHash = fs.existsSync(hashFilePath)
  ? fs.readFileSync(hashFilePath, "utf8").trim()
  : "";

if (hasGeneratedClient && previousHash === currentHash) {
  console.log("Prisma schema unchanged — skipping prisma generate.");
  process.exit(0);
}

console.log("Prisma schema changed (or client missing) — running prisma generate...");
execSync("npx prisma generate", { stdio: "inherit" });

fs.mkdirSync(generatedClientDir, { recursive: true });
fs.writeFileSync(hashFilePath, currentHash, "utf8");
