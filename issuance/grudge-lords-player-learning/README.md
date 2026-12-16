# GRD-17 issuance · Grudge Lords player learning module

The learning module players (and the game's AI) learn Grudge Lords from: the brig escape, combat keys, Heroes Island,
gathering, camp and Quick Craft, build mode, and factions, classes and professions. Every lesson names the file of
@racalvin/grudge-lords it was read from, at commit `37497105`. The opener is the live brig chooser: race, class, name
and leftover points, then BREAK YOUR CHAINS, then the arms card.

| | |
|---|---|
| Module (canonical JSON) | 4,347 B · SHA-256 `b934c03c91646b6a6e362319ecdcaa23f92c326be41ae3d683c34315ddc14b27` |
| Compressed (best of 4) | brotli q11: 1,849 B · SHA-256 `8e233b67f382d2df82d7b4e2ffec948d4f0bc7491cf0bc6ec0b3173167c4607c` |
| Other codecs tried | zstd 22: 2,155 B · deflate 9: 2,160 B · gzip 9: 2,178 B |
| Limit | 10,240 B; the file decompresses back to an identical module |
| GRD-17 issuance block | `7496b1c6c077f66a4f6efbb9869cee59377a97ee32e363850da8df35049b25d4` (Merkle root `694985ad…aa2b`) |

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
