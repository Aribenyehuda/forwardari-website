#!/usr/bin/env bash
set -euo pipefail
rm -rf dist
node --input-type=module <<'JS'
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
const html = readFileSync('index.html', 'utf8');
const worker = readFileSync('worker/index.js', 'utf8').replace('__SITE_HTML__', JSON.stringify(html));
mkdirSync('dist/server', { recursive: true });
mkdirSync('dist/.openai', { recursive: true });
writeFileSync('dist/server/index.js', worker);
copyFileSync('.openai/hosting.json', 'dist/.openai/hosting.json');
JS
