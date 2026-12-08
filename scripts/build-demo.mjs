// Builds the in-browser demo into ./demo-dist and embeds PGlite's .data file as a JS module.
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
const out = process.argv[2] ?? 'demo-dist';
execSync(`npx vite build --outDir ${out} --emptyOutDir`, { stdio: 'inherit', env: { ...process.env, VITE_DEMO: '1' } });
const data = readdirSync(`${out}/assets`).find((f) => f.endsWith('.data'));
writeFileSync(`${out}/assets/pglite-fs.js`, `export default "${readFileSync(`${out}/assets/${data}`).toString('base64')}";\n`);
rmSync(`${out}/assets/${data}`);
console.log('demo ready in', out);
