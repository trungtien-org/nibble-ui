#!/usr/bin/env node
/**
 * nbl-surface-5eras — Token & Pixel Geometry Auditor
 * Scans .tsx/.ts/.jsx/.css files for hardcoded hex colors in UI styles/classes
 * and non-zero rounded corners that violate pixel aesthetics.
 * Zero-dependency Node >= 22 script.
 */

import fs from "node:fs";
import path from "node:path";

const IGNORE_DIRS = new Set(["node_modules", "dist", ".git", "build", ".next", "__tests__"]);
const SCAN_EXTS = new Set([".tsx", ".ts", ".jsx", ".css"]);

const HEX_CLASS_RE = /\b(?:bg|text|border|ring|outline|fill|stroke|from|via|to)-\[#([0-9a-fA-F]{3,8})\]/g;
const INLINE_HEX_RE = /\b(?:color|background|backgroundColor|borderColor|fill|stroke)\s*:\s*["']#([0-9a-fA-F]{3,8})["']/g;
const ROUNDED_CLASS_RE = /\brounded(?:-(?:t|b|l|r|tl|tr|bl|br|s|e))?-(?:sm|md|lg|xl|2xl|3xl|full|\[[^\]]+\])\b/g;
const BORDER_RADIUS_RE = /border-radius\s*:\s*(?!0(?:px|rem|em|%)?\s*[;}]|var\()/gi;

function parseArgs(argv) {
  const args = { dir: ".", json: false, strict: false, maxFindings: 50 };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--json") args.json = true;
    else if (token === "--strict") args.strict = true;
    else if (token === "--max-findings" && argv[i + 1]) {
      args.maxFindings = Math.max(1, Number.parseInt(argv[++i], 10) || 50);
    } else if (token === "--help" || token === "-h") {
      console.log(
        "Usage: node audit-tokens.mjs [dir] [--json] [--strict] [--max-findings 50]",
      );
      process.exit(0);
    } else if (!token.startsWith("-")) {
      args.dir = token;
    }
  }
  return args;
}

function shouldSkipFile(filePath) {
  const norm = filePath.replace(/\\/g, "/");
  if (/\.(?:test|spec)\.[tj]sx?$/.test(norm)) return true;
  if (norm.includes("/styles/tokens.css") || norm.includes("/styles/themes/")) return true;
  return false;
}

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  const stat = fs.statSync(dir);
  if (stat.isFile()) {
    if (SCAN_EXTS.has(path.extname(dir)) && !shouldSkipFile(dir)) files.push(dir);
    return files;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.isFile() && SCAN_EXTS.has(path.extname(entry.name)) && !shouldSkipFile(full)) {
      files.push(full);
    }
  }
  return files;
}

function scanFile(filePath, rootDir) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  const rel = path.relative(rootDir, filePath).replace(/\\/g, "/") || path.basename(filePath);
  const findings = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("//") || line.trim().startsWith("*")) continue;

    HEX_CLASS_RE.lastIndex = 0;
    let m;
    while ((m = HEX_CLASS_RE.exec(line)) !== null) {
      findings.push({
        file: rel,
        line: i + 1,
        rule: "hardcoded-hex-class",
        match: m[0],
        hint: "Replace hardcoded hex utility with var(--nb-*) token.",
      });
    }

    INLINE_HEX_RE.lastIndex = 0;
    while ((m = INLINE_HEX_RE.exec(line)) !== null) {
      findings.push({
        file: rel,
        line: i + 1,
        rule: "hardcoded-hex-inline",
        match: m[0],
        hint: "Prefer CSS custom properties (e.g. var(--nb-fg), var(--nb-surface)).",
      });
    }

    ROUNDED_CLASS_RE.lastIndex = 0;
    while ((m = ROUNDED_CLASS_RE.exec(line)) !== null) {
      findings.push({
        file: rel,
        line: i + 1,
        rule: "rounded-corner",
        match: m[0],
        hint: "Pixel UI enforces sharp 0px corners (use rounded-none or omit).",
      });
    }

    BORDER_RADIUS_RE.lastIndex = 0;
    if (BORDER_RADIUS_RE.test(line) && !/border-radius\s*:\s*0/.test(line)) {
      findings.push({
        file: rel,
        line: i + 1,
        rule: "css-border-radius",
        match: line.trim().slice(0, 60),
        hint: "Use border-radius: 0px or var(--nb-radius).",
      });
    }
  }
  return findings;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const targetDir = path.resolve(args.dir);
  if (!fs.existsSync(targetDir)) {
    console.error(`Directory not found: ${targetDir}`);
    process.exit(1);
  }

  const files = walk(targetDir);
  const allFindings = [];
  for (const file of files) {
    allFindings.push(...scanFile(file, targetDir));
  }

  const byRule = {};
  for (const f of allFindings) {
    byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
  }

  const report = {
    directory: args.dir,
    filesScanned: files.length,
    totalFindings: allFindings.length,
    byRule,
    findings: allFindings.slice(0, args.maxFindings),
    truncated: allFindings.length > args.maxFindings,
  };

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `[nbl-surface-5eras] Scanned ${report.filesScanned} file(s) in ${args.dir} — ${report.totalFindings} finding(s)`,
    );
    if (Object.keys(byRule).length > 0) {
      console.log(
        "Breakdown:",
        Object.entries(byRule)
          .map(([k, v]) => `${k}=${v}`)
          .join(", "),
      );
    }
    for (const f of report.findings.slice(0, 20)) {
      console.log(`  - ${f.file}:${f.line} [${f.rule}] ${f.match}`);
    }
    if (report.totalFindings > 20) {
      console.log(`  ... and ${report.totalFindings - 20} more (use --json to inspect all)`);
    }
  }

  if (args.strict && allFindings.length > 0) {
    process.exit(1);
  }
}

main();
