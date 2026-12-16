// Hash, compress and issue the Grudge Lords player learning module on GRD-17.
//   bun issue.mjs [outdir]   writes dist/ (or outdir): the module, its best compression, and the GRD-17 issuance chain
// Canonical form: keys sorted, no whitespace, UTF-8, so the SHA-256 is the same on any machine.
// Compression: every codec this runtime has, at its strongest setting; the smallest wins and must fit 10 KiB.
// Issuance: a genesis block and an issuance block built with GRD-17's own GrudachainCore (blockchain/blockchain.js in this repo):
// its calculateMerkleRoot, calculateBlockHash and signBlock, unchanged.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MODULE, SOURCE } from "./module.mjs";

const require = createRequire(import.meta.url);
const GrudachainCore = require("../../blockchain/blockchain.js");
const LIMIT = 10 * 1024, OUT = resolve(dirname(fileURLToPath(import.meta.url)), process.argv[2] || "dist");
const sha256 = (b) => createHash("sha256").update(b).digest("hex");

const canonical = (v) => Array.isArray(v) ? `[${v.map(canonical).join(",")}]`
  : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`
  : JSON.stringify(v);

const raw = Buffer.from(canonical(MODULE), "utf8");
const codecs = {
  "brotli-q11": () => zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 24, [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_TEXT, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length } }),
  "gzip-9": () => zlib.gzipSync(raw, { level: 9, memLevel: 9 }),
  "deflate-raw-9": () => zlib.deflateRawSync(raw, { level: 9, memLevel: 9 }),
};
if (typeof Bun !== "undefined" && Bun.zstdCompressSync) codecs["zstd-22"] = () => Buffer.from(Bun.zstdCompressSync(raw, { level: 22 }));
const unpack = { "brotli-q11": zlib.brotliDecompressSync, "gzip-9": zlib.gunzipSync, "deflate-raw-9": zlib.inflateRawSync, "zstd-22": (b) => Buffer.from(Bun.zstdDecompressSync(b)) };

const trials = Object.entries(codecs).map(([name, f]) => { const out = f(); return { name, bytes: out.length, out }; }).sort((a, b) => a.bytes - b.bytes);
const best = trials[0];
const roundTrip = sha256(unpack[best.name](best.out)) === sha256(raw);
if (!roundTrip) throw new Error(`${best.name} did not round-trip`);
if (best.bytes > LIMIT) throw new Error(`best compression is ${best.bytes} B, over the ${LIMIT} B limit`);

// GRD-17 issuance, with GRD-17's own block functions
const core = new GrudachainCore();
const genesis = await core.deployGenesisBlock();
const ext = { "brotli-q11": "br", "gzip-9": "gz", "deflate-raw-9": "deflate", "zstd-22": "zst" }[best.name];
const tx = {
  type: "issuance",
  standard: "GRD-17",
  asset: MODULE.id,
  version: MODULE.version,
  sha256: sha256(raw),
  bytes: raw.length,
  compressed: { algorithm: best.name, bytes: best.bytes, sha256: sha256(best.out), file: `module.json.${ext}`, ratio: +(raw.length / best.bytes).toFixed(2) },
  source: SOURCE,
  issuer: "@@grokbuild for @racalvin",
};
const block = { index: 1, timestamp: Date.now(), previousHash: genesis.hash, merkleRoot: core.calculateMerkleRoot([tx]), nonce: 0, difficulty: 1, transactions: [tx], validator: "grd17-validator" };
block.signature = core.signBlock(tx.sha256);
block.hash = core.calculateBlockHash(block);
const chain = { networkId: core.networkId, consensus: core.consensus, blocks: [genesis, block] };
const valid = block.previousHash === genesis.hash && block.merkleRoot === core.calculateMerkleRoot(block.transactions) && block.hash === core.calculateBlockHash(block);

mkdirSync(OUT, { recursive: true });
const out = (name, data) => writeFileSync(join(OUT, name), data);
out("module.json", JSON.stringify(MODULE, null, 2) + "\n");
out("module.canonical.json", raw);
out(tx.compressed.file, best.out);
out("module.sha256", `${tx.sha256}  module.canonical.json\n${tx.compressed.sha256}  ${tx.compressed.file}\n`);
out("grd17-issuance.json", JSON.stringify(chain, null, 2) + "\n");

console.log(JSON.stringify({
  module: { bytes: raw.length, sha256: tx.sha256 },
  trials: trials.map((t) => `${t.name}: ${t.bytes} B`),
  best: { ...tx.compressed, underLimit: `${best.bytes} / ${LIMIT} B`, roundTrip },
  grd17: { networkId: core.networkId, genesis: genesis.hash, block: block.hash, merkleRoot: block.merkleRoot, chainValid: valid },
}, null, 2));
