#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  let checkOnly = false;
  let rootDir = DEFAULT_ROOT;
  let version = '';
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--check') checkOnly = true;
    else if (a === '--root' && argv[i + 1]) rootDir = path.resolve(argv[++i]);
    else if (!a.startsWith('-')) version = a;
  }
  return { checkOnly, rootDir, version };
}

function detectEol(text) {
  return text.includes('\r\n') ? '\r\n' : '\n';
}

function normalizeEol(text, eol) {
  return text.replace(/\r?\n/g, eol);
}

function extractCacheVersion(swText) {
  const m = swText.match(/const\s+CACHE_NAME\s*=\s*['"]phong-lop3-v([^'"]+)['"]/);
  return m ? m[1] : null;
}

function findVersionIssues(rootDir, expectedVer) {
  const issues = [];
  const swPath = path.join(rootDir, 'sw.js');
  if (!fs.existsSync(swPath)) {
    issues.push('Missing sw.js');
    return issues;
  }
  const files = ['sw.js', ...fs.readdirSync(rootDir).filter(f => f.endsWith('.html')).sort()];

  const swText = fs.readFileSync(swPath, 'utf8');
  const cacheVer = extractCacheVersion(swText);
  if (cacheVer !== expectedVer) {
    issues.push(`sw.js CACHE_NAME version is "${cacheVer}", expected "${expectedVer}"`);
  }

  for (const rel of files) {
    const text = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    const lines = text.split(/\r?\n/);
    lines.forEach((line, idx) => {
      const re = /\?v=([A-Za-z0-9._-]+)/g;
      let m;
      while ((m = re.exec(line)) !== null) {
        if (m[1] !== expectedVer) {
          issues.push(`${rel}:${idx + 1} has ?v=${m[1]} (expected ?v=${expectedVer})`);
        }
      }
    });
  }
  return issues;
}

function run() {
  const { checkOnly, rootDir, version } = parseArgs(process.argv.slice(2));
  const swPath = path.join(rootDir, 'sw.js');
  if (!fs.existsSync(swPath)) {
    console.error(`Error: sw.js not found in ${rootDir}`);
    process.exit(1);
  }

  const swRaw = fs.readFileSync(swPath, 'utf8');
  const currentVer = extractCacheVersion(swRaw);
  if (!currentVer) {
    console.error('Error: Could not find CACHE_NAME = "phong-lop3-v..." in sw.js');
    process.exit(1);
  }

  if (checkOnly) {
    const issues = findVersionIssues(rootDir, currentVer);
    if (issues.length) {
      console.error(`Version check FAILED (sw.js = ${currentVer}):\n` + issues.map(s => `  - ${s}`).join('\n'));
      process.exit(1);
    }
    console.log(`Version check OK: sw.js and all root *.html match v${currentVer}`);
    return;
  }

  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    console.error('Usage: node scripts/bump-version.mjs <X.Y.Z> [--root <dir>] | --check [--root <dir>]');
    process.exit(1);
  }

  const targets = ['sw.js', ...fs.readdirSync(rootDir).filter(f => f.endsWith('.html')).sort()];
  let changed = 0;

  for (const rel of targets) {
    const full = path.join(rootDir, rel);
    const orig = fs.readFileSync(full, 'utf8');
    const eol = detectEol(orig);
    let next = orig;
    if (rel === 'sw.js') {
      next = next.replace(
        /(const\s+CACHE_NAME\s*=\s*['"])phong-lop3-v[^'"]+(['"])/,
        `$1phong-lop3-v${version}$2`
      );
    }
    next = next.replace(/\?v=[A-Za-z0-9._-]+/g, `?v=${version}`);
    next = normalizeEol(next, eol);
    if (next !== orig) {
      fs.writeFileSync(full, next, 'utf8');
      changed++;
      console.log(`Updated ${rel} -> v${version}`);
    }
  }

  const issues = findVersionIssues(rootDir, version);
  if (currentVer !== version) {
    for (const rel of targets) {
      const text = fs.readFileSync(path.join(rootDir, rel), 'utf8');
      if (text.includes(`phong-lop3-v${currentVer}`) || text.includes(`?v=${currentVer}`)) {
        issues.push(`${rel} still references old version ${currentVer}`);
      }
    }
  }

  if (issues.length) {
    console.error('Post-bump verification FAILED:\n' + issues.map(s => `  - ${s}`).join('\n'));
    process.exit(1);
  }

  console.log(`Bump complete: v${currentVer} -> v${version} (${changed} files updated, 0 issues)`);
}

run();
