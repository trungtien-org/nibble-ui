#!/usr/bin/env node
/**
 * nbl-bilingual-pixel-type — EN/VI Parity & Diacritic Clipping Auditor
 * Checks leading-none / line-height: 1 risks and compares EN vs VI object keys.
 * Zero-dependency Node >= 22 script.
 */

import fs from "node:fs";
import path from "node:path";

const IGNORE_DIRS = new Set(["node_modules", "dist", ".git", "build", ".next", "__tests__"]);
const SCAN_EXTS = new Set([".tsx", ".ts", ".jsx", ".css"]);

const LEADING_NONE_RE = /\b(?:leading-none|leading-\[1(?:\.0+)?\])\b/;
const CSS_LH_ONE_RE = /line-height\s*:\s*1(?:\.0+)?(?:\s*[;}]|$)/i;
const VI_DIACRITIC_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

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
        "Usage: node audit-i18n.mjs [dir] [--json] [--strict] [--max-findings 50]",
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

function extractBraceBlock(source, openIndex) {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escaped = false;

  for (let i = openIndex; i < source.length; i++) {
    const ch = source[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      continue;
    }
    if (!inDouble && !inTemplate && ch === "'") {
      inSingle = !inSingle;
      continue;
    }
    if (!inSingle && !inTemplate && ch === '"') {
      inDouble = !inDouble;
      continue;
    }
    if (!inSingle && !inDouble && ch === "`") {
      inTemplate = !inTemplate;
      continue;
    }
    if (inSingle || inDouble || inTemplate) continue;

    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(openIndex + 1, i);
    }
  }
  return null;
}

function collectObjectKeys(body, prefix = "", keys = new Set()) {
  const lines = body.split(/\r?\n/);
  const stack = [];
  for (const raw of lines) {
    const line = raw.replace(/\/\/.*$/, "").trim();
    if (!line) continue;
    const closeCount = (line.match(/^\}/) ? 1 : 0);
    if (closeCount > 0 && stack.length > 0) {
      stack.pop();
    }
    const openMatch = line.match(/^([A-Za-z0-9_]+)\s*:\s*\{/);
    if (openMatch) {
      stack.push(openMatch[1]);
      continue;
    }
    const keyMatch = line.match(/^([A-Za-z0-9_]+)\s*:/);
    if (keyMatch) {
      const fullPath = [...(prefix ? [prefix] : []), ...stack, keyMatch[1]].join(".");
      keys.add(fullPath);
    }
  }
  return keys;
}

function checkParityInFile(source, rel) {
  const enMatch = source.match(/(?:const\s+EN\b[^=]*=\s*\{|\ben\s*:\s*\{)/);
  const viMatch = source.match(/(?:const\s+VI\b[^=]*=\s*\{|\bvi\s*:\s*\{)/);
  if (!enMatch || !viMatch || enMatch.index === undefined || viMatch.index === undefined) {
    return { checked: false, findings: [], summary: null };
  }

  const enOpen = source.indexOf("{", enMatch.index);
  const viOpen = source.indexOf("{", viMatch.index);
  const enBody = extractBraceBlock(source, enOpen);
  const viBody = extractBraceBlock(source, viOpen);
  if (!enBody || !viBody) return { checked: false, findings: [], summary: null };

  const enKeys = collectObjectKeys(enBody);
  const viKeys = collectObjectKeys(viBody);
  const missingInVi = [...enKeys].filter((k) => !viKeys.has(k));
  const missingInEn = [...viKeys].filter((k) => !enKeys.has(k));
  const findings = [];

  for (const key of missingInVi) {
    findings.push({
      file: rel,
      line: 1,
      rule: "missing-vi-key",
      match: key,
      hint: `Translation key "${key}" exists in EN but is missing in VI.`,
    });
  }
  for (const key of missingInEn) {
    findings.push({
      file: rel,
      line: 1,
      rule: "missing-en-key",
      match: key,
      hint: `Translation key "${key}" exists in VI but is missing in EN.`,
    });
  }

  return {
    checked: true,
    findings,
    summary: {
      file: rel,
      enKeys: enKeys.size,
      viKeys: viKeys.size,
      missingInVi: missingInVi.length,
      missingInEn: missingInEn.length,
    },
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const targetDir = path.resolve(args.dir);
  if (!fs.existsSync(targetDir)) {
    console.error(`Directory not found: ${targetDir}`);
    process.exit(1);
  }

  const files = walk(targetDir);
  const findings = [];
  const parityReports = [];

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    const rel = path.relative(targetDir, file).replace(/\\/g, "/") || path.basename(file);
    const lines = content.split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.trim().startsWith("//") || line.trim().startsWith("*")) continue;
      if (LEADING_NONE_RE.test(line) || CSS_LH_ONE_RE.test(line)) {
        const context = lines.slice(Math.max(0, i - 1), Math.min(lines.length, i + 2)).join(" ");
        const hasVi = VI_DIACRITIC_RE.test(context);
        const hasDisplay = /nb-font-display|font-display|<h[1-3]\b/i.test(context);
        if (hasVi || hasDisplay) {
          findings.push({
            file: rel,
            line: i + 1,
            rule: "tight-line-height-diacritics",
            match: line.trim().slice(0, 72),
            hint: "Use leading-[1.35] or leading-snug so Vietnamese diacritics never clip.",
          });
        }
      }
    }

    const parity = checkParityInFile(content, rel);
    if (parity.checked) {
      parityReports.push(parity.summary);
      findings.push(...parity.findings);
    }
  }

  const report = {
    directory: args.dir,
    filesScanned: files.length,
    parityChecks: parityReports,
    totalFindings: findings.length,
    findings: findings.slice(0, args.maxFindings),
    truncated: findings.length > args.maxFindings,
  };

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `[nbl-bilingual-pixel-type] Scanned ${report.filesScanned} file(s) — ${report.totalFindings} finding(s)`,
    );
    for (const p of parityReports) {
      console.log(
        `  Parity ${p.file}: EN=${p.enKeys}, VI=${p.viKeys}, missingInVi=${p.missingInVi}, missingInEn=${p.missingInEn}`,
      );
    }
    for (const f of report.findings.slice(0, 20)) {
      console.log(`  - ${f.file}:${f.line} [${f.rule}] ${f.match}`);
    }
  }

  if (args.strict && findings.length > 0) {
    process.exit(1);
  }
}

main();
