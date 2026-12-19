#!/usr/bin/env node
// Attaches each published package's npm Sigstore attestations to its GitHub release, so the
// release itself carries a signature and SLSA provenance (OpenSSF Scorecard: Signed-Releases).
//   node scripts/release-assets.mjs '[{"name":"@agotasoft/ui","version":"0.16.0"}]'
// Needs `gh` with contents: write. Files per package (e.g. ui-0.16.0):
//   .intoto.jsonl        SLSA v1 provenance (DSSE envelope, one line)
//   .sigstore.json       the Sigstore bundle of that provenance (verify with `cosign verify-blob-attestation`)
//   .publish.sigstore.json  npm's publish attestation bundle
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const packages = JSON.parse(process.argv[2] ?? '[]');
const dir = mkdtempSync(join(tmpdir(), 'release-assets-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function attestations(name, version) {
  const url = `https://registry.npmjs.org/-/npm/v1/attestations/${name}@${version}`;
  for (let i = 0; i < 20; i++) {
    const res = await fetch(url);
    if (res.ok) return (await res.json()).attestations;
    if (res.status !== 404) throw new Error(`${url}: HTTP ${res.status}`);
    await sleep(15_000); // the registry can lag a few minutes after publish
  }
  throw new Error(`${url}: not found after 5 minutes`);
}

for (const { name, version } of packages) {
  const base = `${name.split('/').pop()}-${version}`;
  const list = await attestations(name, version);
  const slsa = list.find((a) => a.predicateType.startsWith('https://slsa.dev/provenance/'));
  const publish = list.find((a) => a.predicateType.includes('npm/attestation'));
  if (!slsa) throw new Error(`${name}@${version}: no SLSA provenance on npm`);
  const files = [
    [`${base}.intoto.jsonl`, JSON.stringify(slsa.bundle.dsseEnvelope) + '\n'],
    [`${base}.sigstore.json`, JSON.stringify(slsa.bundle)],
  ];
  if (publish) files.push([`${base}.publish.sigstore.json`, JSON.stringify(publish.bundle)]);
  const paths = files.map(([file, body]) => {
    const p = join(dir, file);
    writeFileSync(p, body);
    return p;
  });
  execFileSync('gh', ['release', 'upload', `${name}@${version}`, ...paths, '--clobber'], { stdio: 'inherit' });
  console.log(`${name}@${version}: ${files.map(([f]) => f).join(', ')}`);
}
