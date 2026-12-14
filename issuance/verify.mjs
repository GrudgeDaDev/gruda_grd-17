// Verify every GRD-17 issuance record under issuance/*/dist: file hashes, the compressed copy, the chain (recomputed
// with this repo's blockchain/blockchain.js), and, where the folder has issue.mjs, a rebuild that must reproduce the
// module and its compressed copy byte for byte. Exits 1 on the first record that fails.
//   bun issuance/verify.mjs
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import zlib from "node:zlib";

const here = fileURLToPath(new URL(".", import.meta.url));
const GrudachainCore = createRequire(import.meta.url)("../blockchain/blockchain.js");
const core = new GrudachainCore();
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const canonical = (v) => Array.isArray(v) ? `[${v.map(canonical).join(",")}]`
  : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`
  : JSON.stringify(v);
const unpack = { "brotli-q11": zlib.brotliDecompressSync, "gzip-9": zlib.gunzipSync, "deflate-raw-9": zlib.inflateRawSync, "zstd-22": (b) => Buffer.from(Bun.zstdDecompressSync(b)) };

let failed = 0, checked = 0;
for (const name of readdirSync(here, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  const dir = join(here, name), dist = join(dir, "dist");
  if (!existsSync(join(dist, "grd17-issuance.json"))) continue;
  checked++;
  const errs = [];
  const fail = (m) => errs.push(m);
  const chain = JSON.parse(readFileSync(join(dist, "grd17-issuance.json"), "utf8"));
  const [genesis, block] = chain.blocks, tx = block.transactions[0];
  const raw = readFileSync(join(dist, "module.canonical.json")), packed = readFileSync(join(dist, tx.compressed.file));

  // files against the issuance and the checksum file
  if (sha256(raw) !== tx.sha256 || raw.length !== tx.bytes) fail("module.canonical.json does not match the issued sha256/bytes");
  if (sha256(packed) !== tx.compressed.sha256 || packed.length !== tx.compressed.bytes) fail(`${tx.compressed.file} does not match the issued sha256/bytes`);
  if (!unpack[tx.compressed.algorithm] || !unpack[tx.compressed.algorithm](packed).equals(raw)) fail(`${tx.compressed.file} does not decompress to the module`);
  for (const line of readFileSync(join(dist, "module.sha256"), "utf8").trim().split("\n")) {
    const [hash, file] = line.trim().split(/\s+/);
    if (sha256(readFileSync(join(dist, file))) !== hash) fail(`module.sha256: ${file} mismatch`);
  }
  if (canonical(JSON.parse(readFileSync(join(dist, "module.json"), "utf8"))) !== raw.toString("utf8")) fail("module.json is not the canonical module");

  // the chain, recomputed with GrudachainCore
  if (genesis.hash !== core.calculateBlockHash(genesis)) fail("genesis hash does not recompute");
  if (block.previousHash !== genesis.hash) fail("issuance block does not follow genesis");
  if (block.merkleRoot !== core.calculateMerkleRoot(block.transactions)) fail("merkle root does not recompute");
  if (block.hash !== core.calculateBlockHash(block)) fail("block hash does not recompute");
  if (block.signature !== core.signBlock(tx.sha256)) fail("block signature does not recompute");
  if (chain.networkId !== core.networkId) fail("networkId is not GRD-17's");

  // a rebuild reproduces the module and its compressed copy
  if (existsSync(join(dir, "issue.mjs"))) {
    const tmp = mkdtempSync(join(tmpdir(), "grd17-"));
    try {
      const run = spawnSync(process.execPath, [join(dir, "issue.mjs"), tmp], { cwd: dir, encoding: "utf8" });
      if (run.status !== 0) fail(`issue.mjs failed: ${(run.stderr || run.stdout).trim().split("\n").pop()}`);
      else {
        if (!readFileSync(join(tmp, "module.canonical.json")).equals(raw)) fail("rebuild: module differs from the issued one");
        if (!readFileSync(join(tmp, tx.compressed.file)).equals(packed)) fail(`rebuild: ${tx.compressed.file} differs from the issued one`);
      }
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  }

  if (errs.length) { failed++; console.error(`FAIL ${name}\n  - ${errs.join("\n  - ")}`); }
  else console.log(`ok   ${name}  ${tx.asset}@${tx.version}  sha256 ${tx.sha256.slice(0, 12)}  ${tx.compressed.algorithm} ${tx.compressed.bytes} B  block ${block.hash.slice(0, 12)}`);
}
if (!checked) { console.error("no issuance records found"); process.exit(1); }
console.log(`${checked - failed}/${checked} issuance records verified`);
process.exit(failed ? 1 : 0);
