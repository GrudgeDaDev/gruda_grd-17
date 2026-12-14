# GRD-17 issuance · Grudge Lords player learning module

The learning module players (and the game's AI) learn Grudge Lords from: the brig escape, combat keys, Heroes Island,
gathering, camp and Quick Craft, build mode, and factions, classes and professions. Every lesson names the file of
@racalvin/grudge-lords it was read from, at commit `30fdb53f`.

| | |
|---|---|
| Module (canonical JSON) | 4,112 B · SHA-256 `869e3a6b31c288dd41cb8703743fc557abe503921a1200f42570f4c4198a681a` |
| Compressed (best of 4) | brotli q11: 1,759 B · SHA-256 `589120ec1ec5eca4f13001da9a8834785ba72bfdd372f4ab223bd91f47cd36f5` |
| Other codecs tried | zstd 22: 2,046 B · deflate 9: 2,051 B · gzip 9: 2,069 B |
| Limit | 10,240 B; the file decompresses back to an identical module |
| GRD-17 issuance block | `0e2adb28c5931347773c06e8f42203d0c646909360ebab45b5f50958803ae22f` (Merkle root `293452ce…3627`) |

## Files

- `module.mjs`: the module's content.
- `issue.mjs`: builds the canonical form (sorted keys, no whitespace), hashes it, compresses it with every codec the
  runtime has and keeps the smallest, then issues it with this repo's `blockchain/blockchain.js` (GrudachainCore's
  `calculateMerkleRoot`, `calculateBlockHash`, `signBlock`, unchanged). `bun issue.mjs [outdir]`.
- `dist/`: the issued module (`module.json`, `module.canonical.json`), its compressed copy (`module.json.br`), the
  hashes (`module.sha256`, check with `sha256sum -c`) and the issuance chain (`grd17-issuance.json`: a genesis block
  and the issuance block).

## Verify

`bun issuance/verify.mjs` checks every record under `issuance/`: the file hashes, that the compressed copy decompresses
to the module, the chain recomputed with `blockchain/blockchain.js`, and a rebuild that must reproduce the module and
its compressed copy byte for byte. The GRD-17 issuance check workflow runs it on every push and pull request.

## Notes

- There is no live GRD-17 ledger: the GRD-17 and blockchain routes on api.grudge-studio.com answer 404, and
  GrudachainCore keeps its chain in memory. This folder is the issuance record.
- GrudachainCore's `signBlock` is SHA-256 of the data plus a fixed string, so anyone can reproduce it; it marks the
  block as GRD-17's, but it isn't a cryptographic signature.
- Re-running `issue.mjs` reproduces the module and compressed file byte for byte; the blocks get new timestamps and
  so new hashes. Pass an outdir to avoid overwriting the issued `dist/`.
