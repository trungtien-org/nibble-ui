import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_BIN = path.resolve(__dirname, "../../dist/index.js");
const REPO_ROOT = path.resolve(__dirname, "../../../..");

const tempDirs = [];

function makeTempDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

after(() => {
  for (const dir of tempDirs) {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

async function runMcpSessionNdjson(messages) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI_BIN, "mcp"], {
      cwd: REPO_ROOT,
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`MCP exited with ${code}: ${stderr}`));
        return;
      }
      const lines = stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => JSON.parse(line));
      resolve(lines);
    });

    for (const msg of messages) {
      child.stdin.write(`${JSON.stringify(msg)}\n`);
    }
    child.stdin.end();
  });
}

async function runMcpSessionContentLength(messages) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI_BIN, "mcp"], {
      cwd: REPO_ROOT,
      stdio: ["pipe", "pipe", "pipe"],
    });

    let raw = Buffer.alloc(0);
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      raw = Buffer.concat([raw, chunk]);
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`MCP exited with ${code}: ${stderr}`));
        return;
      }
      const responses = [];
      let offset = 0;
      while (offset < raw.length) {
        const headerEnd = raw.indexOf("\r\n\r\n", offset);
        if (headerEnd === -1) break;
        const header = raw.subarray(offset, headerEnd).toString("ascii");
        const match = /Content-Length:\s*(\d+)/i.exec(header);
        assert.ok(match, `Missing Content-Length header in: ${header}`);
        const len = Number.parseInt(match[1], 10);
        const start = headerEnd + 4;
        const body = raw.subarray(start, start + len).toString("utf8");
        responses.push(JSON.parse(body));
        offset = start + len;
      }
      resolve(responses);
    });

    for (const msg of messages) {
      const json = JSON.stringify(msg);
      child.stdin.write(`Content-Length: ${Buffer.byteLength(json, "utf8")}\r\n\r\n${json}`);
    }
    child.stdin.end();
  });
}

describe("nibble-ui mcp stdio server", () => {
  it("handles initialize, ping, tools/list, all 6 tools/call, resources, and errors (NDJSON)", async () => {
    const responses = await runMcpSessionNdjson([
      {
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: {},
          clientInfo: { name: "test-client", version: "1.0.0" },
        },
      },
      { jsonrpc: "2.0", method: "notifications/initialized" },
      { jsonrpc: "2.0", id: 2, method: "ping" },
      { jsonrpc: "2.0", id: 3, method: "tools/list" },
      {
        jsonrpc: "2.0",
        id: 4,
        method: "tools/call",
        params: { name: "list_components", arguments: { type: "block" } },
      },
      {
        jsonrpc: "2.0",
        id: 5,
        method: "tools/call",
        params: { name: "search_components", arguments: { query: "pixel-scene" } },
      },
      {
        jsonrpc: "2.0",
        id: 6,
        method: "tools/call",
        params: { name: "get_component", arguments: { name: "pixel-window", includeCode: false } },
      },
      {
        jsonrpc: "2.0",
        id: 7,
        method: "tools/call",
        params: { name: "list_themes_and_tokens", arguments: {} },
      },
      {
        jsonrpc: "2.0",
        id: 8,
        method: "tools/call",
        params: { name: "get_pixel_art_guide", arguments: { topic: "bit-depth" } },
      },
      {
        jsonrpc: "2.0",
        id: 9,
        method: "tools/call",
        params: {
          name: "generate_pixel_vfx_spec",
          arguments: { effect: "fusion-core", seed: 77, frames: 6, frameSize: 48 },
        },
      },
      { jsonrpc: "2.0", id: 10, method: "resources/list" },
      {
        jsonrpc: "2.0",
        id: 11,
        method: "resources/read",
        params: { uri: "nibble://skills/SKILL.md" },
      },
      { jsonrpc: "2.0", id: 12, method: "unknown/method" },
    ]);

    const byId = new Map(responses.map((r) => [r.id, r]));

    // notifications/initialized produces no response
    assert.equal(responses.length, 12);

    // initialize
    assert.equal(byId.get(1).result.protocolVersion, "2024-11-05");
    assert.equal(byId.get(1).result.serverInfo.name, "nibble-ui-mcp");
    assert.deepEqual(byId.get(1).result.capabilities, { tools: {}, resources: {} });

    // ping
    assert.deepEqual(byId.get(2).result, {});

    // tools/list
    const toolNames = byId.get(3).result.tools.map((t) => t.name);
    assert.deepEqual(toolNames, [
      "list_components",
      "search_components",
      "get_component",
      "list_themes_and_tokens",
      "get_pixel_art_guide",
      "generate_pixel_vfx_spec",
    ]);

    // list_components (blocks)
    const blocks = JSON.parse(byId.get(4).result.content[0].text);
    assert.equal(blocks.filter, "block");
    assert.ok(blocks.total >= 10);
    assert.ok(blocks.items.some((i) => i.name === "pixel-window"));

    // search_components
    const search = JSON.parse(byId.get(5).result.content[0].text);
    assert.ok(search.matches.some((m) => m.name === "pixel-scene"));

    // get_component
    const comp = JSON.parse(byId.get(6).result.content[0].text);
    assert.equal(comp.name, "pixel-window");
    assert.ok(comp.registryDependencies.includes("nibble-provider"));
    assert.ok(Array.isArray(comp.files) && comp.files.length > 0);
    assert.equal(comp.files[0].content, undefined);

    // list_themes_and_tokens
    const tokens = JSON.parse(byId.get(7).result.content[0].text);
    assert.equal(tokens.themes.length, 5);
    assert.equal(tokens.densities.length, 4);
    assert.equal(tokens.bitDepths.length, 3);
    assert.equal(tokens.cursors.length, 2);
    assert.ok(tokens.skyPalettes.Dawn);
    assert.ok(tokens.skyPalettes["Morning Haze"]);

    // get_pixel_art_guide
    const guideText = byId.get(8).result.content[0].text;
    assert.match(guideText, /source: local/);
    assert.match(guideText, /160\s*×\s*90/);
    assert.match(guideText, /mixel/i);

    // generate_pixel_vfx_spec (deterministic check)
    const vfx = JSON.parse(byId.get(9).result.content[0].text);
    assert.equal(vfx.effect, "fusion-core");
    assert.equal(vfx.seed, 77);
    assert.equal(vfx.frameCount, 6);
    assert.equal(vfx.frameSize, 48);
    assert.equal(vfx.frames.length, 6);
    assert.match(vfx.jsxSnippet, /<PixelVfxStudio/);
    assert.match(vfx.jsxSnippet, /effect="fusion-core"/);

    // resources/list & resources/read
    const resourceUris = byId.get(10).result.resources.map((r) => r.uri);
    assert.deepEqual(resourceUris, [
      "nibble://llms.txt",
      "nibble://registry.json",
      "nibble://skills/SKILL.md",
    ]);
    assert.match(byId.get(11).result.contents[0].text, /Nibble UI/);

    // unknown method error
    assert.equal(byId.get(12).error.code, -32601);
  });

  it("supports Content-Length LSP-style stdio framing", async () => {
    const responses = await runMcpSessionContentLength([
      {
        jsonrpc: "2.0",
        id: "init-1",
        method: "initialize",
        params: {},
      },
      {
        jsonrpc: "2.0",
        id: "vfx-1",
        method: "tools/call",
        params: {
          name: "generate_pixel_vfx_spec",
          arguments: { effect: "fire", seed: 123, frames: 4 },
        },
      },
    ]);

    assert.equal(responses.length, 2);
    assert.equal(responses[0].result.serverInfo.name, "nibble-ui-mcp");
    const vfx = JSON.parse(responses[1].result.content[0].text);
    assert.equal(vfx.effect, "fire");
    assert.equal(vfx.frames.length, 4);
  });

  it("returns deterministic VFX output for identical seeds", async () => {
    const makeCall = (id) => ({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: { name: "generate_pixel_vfx_spec", arguments: { effect: "magic", seed: 999, frames: 5 } },
    });
    const responses = await runMcpSessionNdjson([makeCall(1), makeCall(2)]);
    assert.equal(responses[0].result.content[0].text, responses[1].result.content[0].text);
  });
});

describe("nibble-ui skill pack CLI", () => {
  const expectedFiles = [
    "SKILL.md",
    "references/pixel-art-8-16-32bit.md",
    "references/pixel-animation-vfx.md",
    "references/micro-pixel-engine.md",
    "references/theming-and-components.md",
    "references/mcp-and-cli.md",
  ];

  it("installs the full skill pack with --target and contains no internal/commercial leaks", () => {
    const targetDir = makeTempDir("nibble-skill-target-");
    const out = execFileSync(
      process.execPath,
      [CLI_BIN, "skill", "--install", "--target", targetDir],
      { cwd: REPO_ROOT, encoding: "utf8" },
    );
    assert.match(out, /6 written/);

    const forbidden = /\b(itsaplan|license key|billing|pro tier|pro plan|stripe|lemonsqueezy)\b/i;

    for (const rel of expectedFiles) {
      const fullPath = path.join(targetDir, rel);
      assert.ok(fs.existsSync(fullPath), `Missing installed skill file: ${rel}`);
      const content = fs.readFileSync(fullPath, "utf8");
      assert.ok(content.length > 100, `Skill file looks empty: ${rel}`);
      assert.doesNotMatch(content, forbidden, `Forbidden internal term found in ${rel}`);
    }
  });

  it("supports --list, --print, and --claude", () => {
    const listOut = execFileSync(process.execPath, [CLI_BIN, "skill", "--list"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    for (const rel of expectedFiles) {
      assert.ok(listOut.includes(rel), `--list missing ${rel}`);
    }

    const printOut = execFileSync(process.execPath, [CLI_BIN, "skill", "--print"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    assert.match(printOut, /^---\nname: nibble-ui/m);

    const projectDir = makeTempDir("nibble-skill-claude-");
    execFileSync(
      process.execPath,
      [CLI_BIN, "skill", "--install", "--claude", "--cwd", projectDir],
      { cwd: REPO_ROOT, encoding: "utf8" },
    );
    assert.ok(fs.existsSync(path.join(projectDir, ".claude/skills/nibble-ui/SKILL.md")));
    assert.ok(
      fs.existsSync(
        path.join(projectDir, ".claude/skills/nibble-ui/references/mcp-and-cli.md"),
      ),
    );
  });
});
