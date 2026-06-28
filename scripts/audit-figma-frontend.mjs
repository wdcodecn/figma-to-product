#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const root = process.argv[2] || process.cwd();
const sourceDirs = ["src", "app", "components", "pages"].filter((dir) =>
  existsSync(join(root, dir)),
);
const textExts = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".css",
  ".scss",
  ".html",
  ".json",
  ".svg",
]);

const findings = [];
const svgAspectFindings = [];

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".git" || entry === "dist") continue;
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

function add(severity, file, message) {
  findings.push({ severity, file: relative(root, file), message });
}

const files = sourceDirs.flatMap((dir) => walk(join(root, dir)));

for (const file of files) {
  if (!textExts.has(extname(file))) continue;
  const content = readFileSync(file, "utf8");

  if (/localhost:\d+\/assets|127\.0\.0\.1:\d+\/assets/.test(content)) {
    add("error", file, "Figma localhost asset URL remains in source.");
  }

  if (/\bimg(Image|Vector|Frame|Group|Ellipse)[A-Za-z0-9_]*\b/.test(content)) {
    add("warn", file, "Generated Figma asset variable names may still be unreadable.");
  }

  if (/mix-blend-[a-z-]+/.test(content) && /(opacity-|filter|blur-|scale-|translate-)/.test(content)) {
    add("warn", file, "Check blend layers are not inside animated opacity/filter/transform wrappers.");
  }

  if (/preserveAspectRatio=["']none["']/.test(content)) {
    const viewBox = content.match(/viewBox=["']([^"']+)["']/);
    if (viewBox) {
      const [, values] = viewBox;
      const nums = values.trim().split(/\s+/).map(Number);
      const width = nums[2];
      const height = nums[3];
      if (Number.isFinite(width) && Number.isFinite(height) && Math.abs(width - height) > 0.5) {
        svgAspectFindings.push(relative(root, file));
      }
    }
  }
}

if (svgAspectFindings.length > 0) {
  findings.push({
    severity: "warn",
    file: "svg-assets",
    message: `${svgAspectFindings.length} non-square SVGs use preserveAspectRatio=none. Spot-check icons/logos that render in square containers. First examples: ${svgAspectFindings.slice(0, 8).join(", ")}`,
  });
}

const packageJsonPath = join(root, "package.json");
if (existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));
  if (!packageJson.scripts?.build) findings.push({
    severity: "warn",
    file: "package.json",
    message: "No build script found.",
  });
  if (!packageJson.scripts?.lint) findings.push({
    severity: "warn",
    file: "package.json",
    message: "No lint script found.",
  });
}

if (findings.length === 0) {
  console.log("OK: no obvious Figma frontend audit issues found.");
  process.exit(0);
}

for (const finding of findings) {
  console.log(`${finding.severity.toUpperCase()} ${finding.file}: ${finding.message}`);
}

process.exit(findings.some((finding) => finding.severity === "error") ? 1 : 0);
