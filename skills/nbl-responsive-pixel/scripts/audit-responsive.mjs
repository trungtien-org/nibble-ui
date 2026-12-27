#!/usr/bin/env node
/**
 * nbl-responsive-pixel — Viewport Overflow, Popup Clamp & Z-Index Auditor
 * Zero-dependency Node >= 22 script.
 */

import fs from "node:fs";
import path from "node:path";

const IGNORE_DIRS = new Set(["node_modules", "dist", ".git", "build", ".next", "__tests__"]);
const SCAN_EXTS = new Set([".tsx", ".jsx", ".ts", ".css"]);

const FIXED_WIDTH_RE = /(?<![a-z0-9:-])(?:min-)?w-\[(\d+)px\]/g;
const HIGH_Z_RE = /(?<![a-z0-9:-])z-(?:50|\[\d{3,}\])/g;
const POPUP_EDGE_RE = /\babsolute\b[^\n"']*?\b(?:right-0|left-0)\b/g;

function parseArgs(argv) {
  const args = { dir: ".", json: false, strict: false, minWidth: 360, maxFindings: 50 };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--json") args.json = true;
    else if (token === "--strict") args.strict = true;
    else if (token === "--min-width" && argv[i + 1]) {
      args.minWidth = Math.max(240, Number.parseInt(argv[++i], 10) || 360);
    } else if (token === "--max-findings" && argv[i + 1]) {
      args.maxFindings = Math.max(1, Number.parseInt(argv[++i], 10) || 50);
    } else if (token === "--help" || token === "-h") {
      console.log(
        "Usage: node audit-responsive.mjs [dir] [--min-width 360] [--json] [--strict]",
      );
      process.exit(0);
    } else if (!token.startsWith("-")) {
      args.dir = token;
    }
  }
  return args;
}

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  const stat = fs.statSync(dir);
  if (stat.isFile()) {
    if (SCAN_EXTS.has(path.extname(dir))) files.push(dir);
    return files;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (
      entry.isFile() &&
      SCAN_EXTS.has(path.extname(entry.name)) &&
      !/\.(?:test|spec)\.[tj]sx?$/.test(entry.name)
    ) {
      files.push(full);
    }
  }
  return files;
}

function scanFile(filePath, rootDir, minWidth) {
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  const rel = path.relative(rootDir, filePath).replace(/\\/g, "/") || path.basename(filePath);
  const findings = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("//") || line.trim().startsWith("*")) continue;

    FIXED_WIDTH_RE.lastIndex = 0;
    let m;
    while ((m = FIXED_WIDTH_RE.exec(line)) !== null) {
      const px = Number.parseInt(m[1], 10);
      if (px > minWidth && !line.includes("max-w-full") && !line.includes("max-w-[calc(")) {
        findings.push({
          file: rel,
          line: i + 1,
          rule: "wide-fixed-width",
          match: m[0],
          hint: `Width ${px}px exceeds ${minWidth}px viewport; add max-w-full or responsive prefix (sm:/md:).`,
        });
      }
    }

    HIGH_Z_RE.lastIndex = 0;
    while ((m = HIGH_Z_RE.exec(line)) !== null) {
      if (!line.includes("isolate") && !filePath.endsWith("crt-overlay.tsx")) {
        findings.push({
          file: rel,
          line: i + 1,
          rule: "high-z-index",
          match: m[0],
          hint: "Isolate stacking contexts with `isolate` and keep container CRT overlays at z-10.",
        });
      }
    }

    POPUP_EDGE_RE.lastIndex = 0;
    while ((m = POPUP_EDGE_RE.exec(line)) !== null) {
      if (
        (line.includes("w-[") || line.includes("min-w-[")) &&
        !line.includes("max-w-") &&
        !line.includes("inset-x-")
      ) {
        findings.push({
          file: rel,
          line: i + 1,
          rule: "unclamped-popup",
          match: m[0].slice(0, 60),
          hint: "Add max-w-[calc(100vw-1rem)] so anchored popups never clip off-screen on mobile.",
        });
      }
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
    allFindings.push(...scanFile(file, targetDir, args.minWidth));
  }

  const byRule = {};
  for (const f of allFindings) {
    byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
  }

  const report = {
    directory: args.dir,
    minWidth: args.minWidth,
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
      `[nbl-responsive-pixel] Scanned ${report.filesScanned} file(s) (>= ${args.minWidth}px check) — ${report.totalFindings} finding(s)`,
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
