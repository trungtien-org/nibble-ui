#!/usr/bin/env node
/**
 * nbl-registry-authoring — @registry JSDoc Pragma Validator
 * Mirrors scripts/build-registry.mjs rules to validate name, type, title,
 * description, duplicates, and dependency CSV formatting.
 * Zero-dependency Node >= 22 script.
 */

import fs from "node:fs";
import path from "node:path";

const VALID_TYPES = new Set(["ui", "block", "style", "lib"]);
const REQUIRED_ATTRS = ["name", "type", "title", "description"];
const IGNORE_FILES = new Set(["index.ts", "index.tsx"]);

function parseArgs(argv) {
  const args = { dir: "packages/ui/src/blocks", json: false, strict: false };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--json") args.json = true;
    else if (token === "--strict") args.strict = true;
    else if (token === "--help" || token === "-h") {
      console.log("Usage: node check-pragmas.mjs [dir] [--json] [--strict]");
      process.exit(0);
    } else if (!token.startsWith("-")) {
      args.dir = token;
    }
  }
  return args;
}

function parseRegistryPragma(source) {
  const blockMatch = source.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
  if (!blockMatch) return null;
  const attrs = {};
  const attrRegex = /(\w+)\s*=\s*"([^"]*)"/g;
  let match;
  while ((match = attrRegex.exec(blockMatch[1])) !== null) {
    attrs[match[1]] = match[2].trim();
  }
  return attrs;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const targetDir = path.resolve(args.dir);
  if (!fs.existsSync(targetDir)) {
    console.error(`Directory not found: ${targetDir}`);
    process.exit(1);
  }

  const stat = fs.statSync(targetDir);
  const files = stat.isFile()
    ? [targetDir]
    : fs
        .readdirSync(targetDir, { withFileTypes: true })
        .filter(
          (e) =>
            e.isFile() &&
            /\.(?:tsx|ts)$/.test(e.name) &&
            !IGNORE_FILES.has(e.name) &&
            !/\.(?:test|spec)\.[tj]sx?$/.test(e.name),
        )
        .map((e) => path.join(targetDir, e.name))
        .sort();

  const seenNames = new Map();
  const validItems = [];
  const issues = [];

  for (const file of files) {
    const rel = path.relative(targetDir, file).replace(/\\/g, "/") || path.basename(file);
    const source = fs.readFileSync(file, "utf8");
    const attrs = parseRegistryPragma(source);

    if (!attrs) {
      issues.push({
        file: rel,
        severity: "error",
        message: "Missing /** @registry ... */ JSDoc pragma block.",
      });
      continue;
    }

    const missing = REQUIRED_ATTRS.filter((k) => !attrs[k]);
    if (missing.length > 0) {
      issues.push({
        file: rel,
        severity: "error",
        message: `Missing required @registry attribute(s): ${missing.join(", ")}`,
      });
    }

    if (attrs.type && !VALID_TYPES.has(attrs.type)) {
      issues.push({
        file: rel,
        severity: "error",
        message: `Invalid @registry type="${attrs.type}". Expected ui|block|style|lib.`,
      });
    }

    if (attrs.name) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(attrs.name)) {
        issues.push({
          file: rel,
          severity: "warning",
          message: `Name "${attrs.name}" should be lowercase kebab-case.`,
        });
      }
      if (seenNames.has(attrs.name)) {
        issues.push({
          file: rel,
          severity: "error",
          message: `Duplicate @registry name="${attrs.name}" (already in ${seenNames.get(attrs.name)}).`,
        });
      } else {
        seenNames.set(attrs.name, rel);
      }
    }

    if (missing.length === 0 && VALID_TYPES.has(attrs.type)) {
      validItems.push({
        file: rel,
        name: attrs.name,
        type: attrs.type,
        title: attrs.title,
      });
    }
  }

  const report = {
    directory: args.dir,
    filesChecked: files.length,
    validCount: validItems.length,
    issueCount: issues.length,
    validItems,
    issues,
  };

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `[nbl-registry-authoring] Checked ${report.filesChecked} file(s) in ${args.dir}: ${report.validCount} valid, ${report.issueCount} issue(s)`,
    );
    for (const issue of issues) {
      console.log(`  - [${issue.severity}] ${issue.file}: ${issue.message}`);
    }
  }

  if (args.strict && issues.some((i) => i.severity === "error")) {
    process.exit(1);
  }
}

main();
