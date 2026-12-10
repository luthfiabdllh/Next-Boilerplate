#!/usr/bin/env node
// Copies nest-boilerplate's contract snapshot into contract/openapi.json and
// regenerates the backend types from it.
//
//   npm run contract:pull                          ../nest-boilerplate/openapi.json
//   npm run contract:pull -- <file|url>            e.g. a raw GitHub URL of the backend repo
//
// Then `npm run contract:check` shows what Next must adapt (RBAC, error codes, types).
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const source = process.argv[2] ?? '../nest-boilerplate/openapi.json';
const text = source.startsWith('http')
  ? await (await fetch(source)).text()
  : await readFile(source, 'utf8');
JSON.parse(text); // fail early on anything that is not JSON
await writeFile('contract/openapi.json', text.endsWith('\n') ? text : `${text}\n`);
console.info(`[contract:pull] contract/openapi.json ← ${source}`);
execFileSync('node', ['scripts/generate-api-types.mjs'], { stdio: 'inherit' });
