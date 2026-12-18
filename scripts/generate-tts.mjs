#!/usr/bin/env node
/**
 * Dev-only CLI tool to synthesize natural Vietnamese/English MP3 audio via Gemini 3.8 TTS.
 * Reads GEMINI_API_KEY exclusively from process.env (never stored or printed in repo).
 *
 * Usage:
 *   node scripts/generate-tts.mjs --sample --dry-run
 *   node scripts/generate-tts.mjs --sample
 *   node scripts/generate-tts.mjs --scope=read-aloud --model=flash --voice=Sulafat
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as vm from 'node:vm';
import * as crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const READ_ALOUD_DATA = path.join(ROOT, 'read-aloud-data.js');
const IOE_DATA = path.join(ROOT, 'data.js');
const READ_ALOUD_DIR = path.join(ROOT, 'assets', 'audio', 'read-aloud');
const SAMPLES_DIR = path.join(ROOT, 'assets', 'audio', 'samples');
const TV_DICT_DIR = path.join(ROOT, 'assets', 'audio', 'tv');
const IOE_DIR = path.join(ROOT, 'assets', 'audio', 'ioe');
const MANIFEST_PATH = path.join(READ_ALOUD_DIR, 'manifest.json');

const MODELS = {
  flash: 'gemini-3.8-flash-tts',
  lite: 'gemini-3.8-flash-lite-tts'
};

const DEFAULT_VI_STYLE = 'Warm, clear, cheerful Vietnamese primary school teacher reading slowly and expressively for a Grade 3 child';
const DEFAULT_EN_STYLE = 'Clear, friendly, standard British English teacher speaking at a steady pace for a primary school student';

function parseArgs(argv) {
  const opts = {
    sample: false,
    scope: 'read-aloud',
    model: 'flash',
    voice: 'Sulafat',
    altVoice: 'Vindemiatrix',
    enVoice: 'Zephyr',
    bitrate: '48k',
    apiVersion: 'v1beta',
    limit: 0,
    force: false,
    missingOnly: false,
    dryRun: false,
    overwriteIoe: false,
    delayMs: 1200
  };
  for (const arg of argv) {
    if (arg === '--sample') opts.sample = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--missing-only') opts.missingOnly = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--overwrite-ioe') opts.overwriteIoe = true;
    else if (arg.startsWith('--limit=')) opts.limit = Math.max(0, Number(arg.slice(8)) || 0);
    else if (arg.startsWith('--scope=')) opts.scope = arg.slice(8);
    else if (arg.startsWith('--model=')) opts.model = arg.slice(8);
    else if (arg.startsWith('--voice=')) opts.voice = arg.slice(8);
    else if (arg.startsWith('--alt-voice=')) opts.altVoice = arg.slice(12);
    else if (arg.startsWith('--en-voice=')) opts.enVoice = arg.slice(11);
    else if (arg.startsWith('--bitrate=')) opts.bitrate = arg.slice(10);
    else if (arg.startsWith('--api-version=')) opts.apiVersion = arg.slice(14);
    else if (arg.startsWith('--delay=')) opts.delayMs = Math.max(200, Number(arg.slice(8)) || 1200);
    else if (arg === '--help' || arg === '-h') {
      console.log([
        'Usage: node scripts/generate-tts.mjs [options]',
        '  --sample               Generate only 4 Phase-1 sample MP3s (RA #1 x 2 voices, RA #2, IOE q1)',
        '  --scope=read-aloud|ioe|all  Target batch scope (default: read-aloud; never overwrites audio/tv)',
        '  --model=flash|lite     gemini-3.8-flash-tts (default) or gemini-3.8-flash-lite-tts',
        '  --voice=NAME           Primary Vietnamese voice (default: Sulafat)',
        '  --alt-voice=NAME       Second Vietnamese voice for --sample comparison (default: Vindemiatrix)',
        '  --en-voice=NAME        English voice for IOE (default: Zephyr)',
        '  --bitrate=48k|64k      Mono MP3 bitrate (default: 48k)',
        '  --api-version=v1|v1beta Interactions API version (default: v1beta)',
        '  --force                Regenerate even if matching hashed file exists',
        '  --missing-only         Skip IDs already present in manifest.json (preserve existing model/files)',
        '  --dry-run              Show inventory, estimates, and planned filenames without calling API'
      ].join('\n'));
      process.exit(0);
    }
  }
  if (!MODELS[opts.model]) {
    throw new Error(`Invalid --model=${opts.model}. Use flash or lite.`);
  }
  if (!['read-aloud', 'tv', 'ioe', 'all'].includes(opts.scope)) {
    throw new Error(`Invalid --scope=${opts.scope}.`);
  }
  return opts;
}

function loadReadAloudCards() {
  const code = fs.readFileSync(READ_ALOUD_DATA, 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(code, ctx, { filename: 'read-aloud-data.js' });
  const cards = Array.isArray(ctx.window.READ_ALOUD_CARDS) ? ctx.window.READ_ALOUD_CARDS : [];
  return cards;
}

function loadIoeListeningQuestions() {
  const code = fs.readFileSync(IOE_DATA, 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(`${code}\n;window.__EXPORT_SECTIONS = typeof IOE_SECTIONS !== 'undefined' ? IOE_SECTIONS : [];`, ctx, { filename: 'data.js' });
  const sections = Array.isArray(ctx.window.__EXPORT_SECTIONS) ? ctx.window.__EXPORT_SECTIONS : [];
  const listening = [];
  sections.forEach(sec => {
    if (sec && sec.type === 'listening' && Array.isArray(sec.questions)) {
      sec.questions.forEach(q => {
        if (q && q.transcript) {
          listening.push({ id: q.id, prompt: q.prompt, transcript: q.transcript });
        }
      });
    }
  });
  return listening;
}

function countDirStats(dirPath, ext = '.mp3') {
  if (!fs.existsSync(dirPath)) return { count: 0, bytes: 0 };
  const files = fs.readdirSync(dirPath).filter(f => f.toLowerCase().endsWith(ext));
  const bytes = files.reduce((sum, f) => sum + fs.statSync(path.join(dirPath, f)).size, 0);
  return { count: files.length, bytes };
}

function findFullFfmpeg() {
  const candidates = [];
  candidates.push('ffmpeg');
  const localAppData = process.env.LOCALAPPDATA || '';
  if (localAppData) {
    const pkgRoot = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages');
    if (fs.existsSync(pkgRoot)) {
      for (const entry of fs.readdirSync(pkgRoot)) {
        if (entry.startsWith('Gyan.FFmpeg')) {
          const walk = dir => {
            for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
              const p = path.join(dir, item.name);
              if (item.isDirectory()) walk(p);
              else if (item.name.toLowerCase() === 'ffmpeg.exe') candidates.push(p);
            }
          };
          walk(path.join(pkgRoot, entry));
        }
      }
    }
  }
  const wingetLinks = localAppData ? path.join(localAppData, 'Microsoft', 'WinGet', 'Links', 'ffmpeg.exe') : '';
  if (wingetLinks && fs.existsSync(wingetLinks)) candidates.push(wingetLinks);

  for (const bin of candidates) {
    try {
      const out = execFileSync(bin, ['-encoders'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      if (out.includes('libmp3lame')) return bin;
    } catch (_) {}
  }
  return null;
}

async function loadGenAISdk() {
  const candidates = [];
  if (process.env.GENAI_SDK_PATH) candidates.push(pathToFileURL(path.resolve(process.env.GENAI_SDK_PATH)).href);
  const siblingSdk = path.resolve(ROOT, '..', 'SonHaPoster', 'node_modules', '@google', 'genai', 'dist', 'node', 'index.mjs');
  if (fs.existsSync(siblingSdk)) candidates.push(pathToFileURL(siblingSdk).href);
  candidates.push('@google/genai');
  const home = os.homedir();
  const extNode = path.join(home, '.gemini', 'config', 'skills', 'nano-banana-parallax', 'scripts', 'node_modules', '@google', 'genai', 'dist', 'node', 'index.mjs');
  if (fs.existsSync(extNode)) candidates.push(pathToFileURL(extNode).href);

  for (const mod of candidates) {
    try {
      const imported = await import(mod);
      if (imported && imported.GoogleGenAI) return imported.GoogleGenAI;
    } catch (_) {}
  }
  throw new Error('Could not locate @google/genai SDK outside repo. Set GENAI_SDK_PATH or install outside D:\\Phong.');
}

function contentHash8(text, voice, model, style) {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify({ text, voice, model, style }), 'utf8')
    .digest('hex')
    .slice(0, 8);
}

function countWords(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

function buildTasks(opts, cards, ioeQuestions) {
  const modelId = MODELS[opts.model];
  const tasks = [];

  if (opts.sample) {
    const c1 = cards.find(c => Number(c.id) === 1) || cards[0];
    const c2 = cards.find(c => Number(c.id) === 2) || cards[1];
    const q1 = ioeQuestions.find(q => Number(q.id) === 1) || ioeQuestions[0];

    if (c1) {
      const text1 = `${c1.title}. ${c1.passage}`;
      const h1 = contentHash8(text1, opts.voice, modelId, DEFAULT_VI_STYLE);
      tasks.push({
        id: 'ra-01',
        label: `Phiếu đọc 1 (${c1.title}) · Giọng ${opts.voice}`,
        text: text1,
        voice: opts.voice,
        style: DEFAULT_VI_STYLE,
        modelId,
        hash: h1,
        outDir: READ_ALOUD_DIR,
        file: `ra-01-${h1}.mp3`,
        registerManifest: true
      });
      const h1Alt = contentHash8(text1, opts.altVoice, modelId, DEFAULT_VI_STYLE);
      tasks.push({
        id: `ra-01-${opts.altVoice.toLowerCase()}`,
        label: `Phiếu đọc 1 (${c1.title}) · Giọng thử 2: ${opts.altVoice}`,
        text: text1,
        voice: opts.altVoice,
        style: DEFAULT_VI_STYLE,
        modelId,
        hash: h1Alt,
        outDir: SAMPLES_DIR,
        file: `ra-01-${opts.altVoice}-${h1Alt}.mp3`,
        registerManifest: false
      });
    }
    if (c2) {
      const text2 = `${c2.title}. ${c2.passage}`;
      const h2 = contentHash8(text2, opts.voice, modelId, DEFAULT_VI_STYLE);
      tasks.push({
        id: 'ra-02',
        label: `Phiếu đọc 2 (${c2.title}) · Giọng ${opts.voice}`,
        text: text2,
        voice: opts.voice,
        style: DEFAULT_VI_STYLE,
        modelId,
        hash: h2,
        outDir: READ_ALOUD_DIR,
        file: `ra-02-${h2}.mp3`,
        registerManifest: true
      });
    }
    if (q1) {
      const hIoe = contentHash8(q1.transcript, opts.enVoice, modelId, DEFAULT_EN_STYLE);
      tasks.push({
        id: 'ioe-q1',
        label: `IOE Nghe q1 (bản thử so với q1.mp3 cũ) · Giọng ${opts.enVoice}`,
        text: q1.transcript,
        voice: opts.enVoice,
        style: DEFAULT_EN_STYLE,
        modelId,
        hash: hIoe,
        outDir: SAMPLES_DIR,
        file: `ioe-q1-${opts.enVoice}-${hIoe}.mp3`,
        registerManifest: false
      });
    }
    return tasks;
  }

  if (opts.scope === 'read-aloud' || opts.scope === 'all') {
    cards.forEach(c => {
      const id = `ra-${String(c.id).padStart(2, '0')}`;
      const text = `${c.title}. ${c.passage}`;
      const hash = contentHash8(text, opts.voice, modelId, DEFAULT_VI_STYLE);
      tasks.push({
        id,
        label: `Phiếu đọc ${c.id}: ${c.title}`,
        text,
        voice: opts.voice,
        style: DEFAULT_VI_STYLE,
        modelId,
        hash,
        outDir: READ_ALOUD_DIR,
        file: `${id}-${hash}.mp3`,
        registerManifest: true
      });
    });
  }

  if (opts.scope === 'ioe' || opts.scope === 'all') {
    ioeQuestions.forEach(q => {
      const hash = contentHash8(q.transcript, opts.enVoice, modelId, DEFAULT_EN_STYLE);
      tasks.push({
        id: `ioe-q${q.id}`,
        label: `IOE Nghe q${q.id}`,
        text: q.transcript,
        voice: opts.enVoice,
        style: DEFAULT_EN_STYLE,
        modelId,
        hash,
        outDir: opts.overwriteIoe ? IOE_DIR : SAMPLES_DIR,
        file: opts.overwriteIoe ? `q${q.id}.mp3` : `ioe-q${q.id}-${opts.enVoice}-${hash}.mp3`,
        registerManifest: false
      });
    });
  }
  if (opts.limit > 0) {
    return tasks.slice(0, opts.limit);
  }
  return tasks;
}

function readManifestSafe() {
  try {
    if (fs.existsSync(MANIFEST_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        return {
          version: 1,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
          model: parsed.model || 'gemini-3.8-flash-tts',
          defaultVoice: parsed.defaultVoice || 'Sulafat',
          entries: parsed.entries && typeof parsed.entries === 'object' ? parsed.entries : {}
        };
      }
    }
  } catch (_) {}
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    model: 'gemini-3.8-flash-tts',
    defaultVoice: 'Sulafat',
    entries: {}
  };
}

function extractAudioBase64(interaction) {
  if (interaction && interaction.output_audio && interaction.output_audio.data) {
    return {
      data: interaction.output_audio.data,
      mimeType: interaction.output_audio.mime_type || 'audio/wav'
    };
  }
  const steps = Array.isArray(interaction && interaction.steps) ? interaction.steps : [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const content = Array.isArray(steps[i].content) ? steps[i].content : [];
    for (let j = content.length - 1; j >= 0; j--) {
      if (content[j] && content[j].type === 'audio' && content[j].data) {
        return { data: content[j].data, mimeType: content[j].mime_type || 'audio/wav' };
      }
    }
  }
  return null;
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function synthesizeWithRetry(client, task) {
  const maxRetries = 4;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const interaction = await client.interactions.create({
        model: task.modelId,
        input: [{
          type: 'user_input',
          content: [{
            type: 'text',
            text: task.text,
            annotations: [{
              type: 'speech_metadata',
              style: task.style
            }]
          }]
        }],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ voice: task.voice }]
        }
      });
      const audioObj = extractAudioBase64(interaction);
      if (!audioObj || !audioObj.data) {
        throw new Error(`No audio data returned for ${task.id}`);
      }
      return Buffer.from(audioObj.data, 'base64');
    } catch (err) {
      const msg = String((err && (err.message || err.status)) || err || '');
      const retryable = /\b(429|500|502|503|504)\b|rate|quota|temporarily|ECONNRESET|ETIMEDOUT/i.test(msg);
      if (!retryable || attempt >= maxRetries) throw err;
      const waitMs = Math.min(30000, 2000 * Math.pow(2, attempt)) + Math.round(Math.random() * 500);
      console.warn(`[retry ${attempt + 1}/${maxRetries}] ${task.id} (${msg.slice(0, 80)}) -> chờ ${Math.round(waitMs / 1000)}s`);
      await sleep(waitMs);
    }
  }
  throw new Error(`Exhausted retries for ${task.id}`);
}

function encodeWavToMp3(ffmpegBin, wavBuf, outPath, bitrate) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const tmpWav = path.join(os.tmpdir(), `phong-tts-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.wav`);
  try {
    fs.writeFileSync(tmpWav, wavBuf);
    execFileSync(ffmpegBin, [
      '-y', '-loglevel', 'error',
      '-i', tmpWav,
      '-ac', '1',
      '-ar', '24000',
      '-c:a', 'libmp3lame',
      '-b:a', bitrate,
      '-write_xing', '1',
      outPath
    ], { stdio: ['ignore', 'pipe', 'pipe'] });
  } finally {
    try { if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav); } catch (_) {}
  }
}

function removeStaleIdFiles(dirPath, id, keepFile) {
  if (!fs.existsSync(dirPath)) return;
  const prefix = `${id}-`;
  for (const name of fs.readdirSync(dirPath)) {
    if (name !== keepFile && name.startsWith(prefix) && name.endsWith('.mp3')) {
      try { fs.unlinkSync(path.join(dirPath, name)); } catch (_) {}
    }
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const cards = loadReadAloudCards();
  const ioeQuestions = loadIoeListeningQuestions();
  const tvStats = countDirStats(TV_DICT_DIR);
  const ioeStats = countDirStats(IOE_DIR);
  const raStats = countDirStats(READ_ALOUD_DIR);
  const totalWordsRa = cards.reduce((s, c) => s + countWords(`${c.title}. ${c.passage}`), 0);
  const estSecRa = Math.round((totalWordsRa / 135) * 60);
  const kbps = parseInt(opts.bitrate, 10) || 48;
  const estBytesRa = Math.round((estSecRa * kbps * 1000) / 8);

  const ffmpegBin = findFullFfmpeg();
  const tasks = buildTasks(opts, cards, ioeQuestions);

  console.log('=== KHAO SAT AUDIO PHONG LOP 3 ===');
  console.log(`- Đọc thành tiếng (Tiếng Việt): ${cards.length} phiếu (~${totalWordsRa} chữ, ~${estSecRa}s tổng audio, ước tính ~${Math.round(estBytesRa / 1024)} KB ở ${opts.bitrate} mono)`);
  console.log(`- Chính tả cũ (assets/audio/tv/): ${tvStats.count} file MP3 (${(tvStats.bytes / 1024 / 1024).toFixed(2)} MB) [GIỮ NGUYÊN]`);
  console.log(`- Nghe IOE cũ (assets/audio/ioe/): ${ioeStats.count} file MP3 (${Math.round(ioeStats.bytes / 1024)} KB, ${ioeQuestions.length} câu listening) [GIỮ NGUYÊN]`);
  console.log(`- Đọc thành tiếng đã có (assets/audio/read-aloud/): ${raStats.count} file`);
  console.log(`- FFmpeg (libmp3lame): ${ffmpegBin || 'NOT FOUND'}`);
  console.log(`- Model: ${MODELS[opts.model]} (API ${opts.apiVersion}) · Giọng chính: ${opts.voice} · Thử 2: ${opts.altVoice} · IOE: ${opts.enVoice}`);
  console.log(`- Số file lượt này: ${tasks.length} (${opts.sample ? 'CHẾ ĐỘ MẪU PHA 1' : opts.scope})`);

  if (opts.dryRun) {
    tasks.forEach((t, i) => {
      console.log(`  [${i + 1}] ${t.id} -> ${path.relative(ROOT, path.join(t.outDir, t.file))} (hash=${t.hash})`);
    });
    console.log('DRY RUN OK (chưa gọi Gemini API).');
    return;
  }

  if (!ffmpegBin) {
    console.error('Lỗi: chưa tìm thấy ffmpeg có encoder libmp3lame. Hãy chạy: winget install --id Gyan.FFmpeg -e');
    process.exit(1);
  }

  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    console.error([
      'Thiếu biến môi trường GEMINI_API_KEY. Hãy chạy 2 dòng sau trong PowerShell (KHÔNG lưu khóa vào tệp):',
      '  $env:GEMINI_API_KEY = "YOUR_KEY_HERE"',
      `  node "${__filename}"${opts.sample ? ' --sample' : ''}`
    ].join('\n'));
    process.exit(2);
  }

  const GoogleGenAI = await loadGenAISdk();
  const clientOpts = { apiKey };
  if (opts.apiVersion && opts.apiVersion !== 'v1') {
    clientOpts.httpOptions = { apiVersion: opts.apiVersion };
  }
  const client = new GoogleGenAI(clientOpts);
  const manifest = readManifestSafe();
  let generated = 0;
  let skipped = 0;

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    const outPath = path.join(task.outDir, task.file);
    if (opts.missingOnly && task.registerManifest && manifest.entries[task.id] && manifest.entries[task.id].file) {
      const existingPath = path.join(task.outDir, manifest.entries[task.id].file);
      if (fs.existsSync(existingPath) && fs.statSync(existingPath).size > 512) {
        skipped++;
        console.log(`[skip-existing ${i + 1}/${tasks.length}] ${task.label} -> ${manifest.entries[task.id].file}`);
        continue;
      }
    }
    if (!opts.force && fs.existsSync(outPath) && fs.statSync(outPath).size > 512) {
      skipped++;
      if (task.registerManifest) {
        manifest.entries[task.id] = {
          file: task.file,
          hash: task.hash,
          voice: task.voice,
          model: task.modelId,
          bytes: fs.statSync(outPath).size
        };
      }
      console.log(`[skip ${i + 1}/${tasks.length}] ${task.label} -> ${task.file}`);
      continue;
    }

    const wavBuf = await synthesizeWithRetry(client, task);
    encodeWavToMp3(ffmpegBin, wavBuf, outPath, opts.bitrate);
    const size = fs.statSync(outPath).size;
    generated++;

    if (task.registerManifest) {
      removeStaleIdFiles(task.outDir, task.id, task.file);
      manifest.entries[task.id] = {
        file: task.file,
        hash: task.hash,
        voice: task.voice,
        model: task.modelId,
        bytes: size
      };
      if (!opts.missingOnly) {
        manifest.model = task.modelId;
      }
      manifest.defaultVoice = opts.voice;
      manifest.updatedAt = new Date().toISOString();
      fs.mkdirSync(READ_ALOUD_DIR, { recursive: true });
      fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    }

    console.log(`[ok ${i + 1}/${tasks.length}] ${task.label} -> ${path.relative(ROOT, outPath)} (${(size / 1024).toFixed(1)} KB)`);
    if (i < tasks.length - 1) await sleep(opts.delayMs);
  }

  fs.mkdirSync(READ_ALOUD_DIR, { recursive: true });
  manifest.updatedAt = new Date().toISOString();
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Hoàn tất: tạo mới ${generated}, bỏ qua ${skipped}. Manifest: ${path.relative(ROOT, MANIFEST_PATH)}`);
}

main().catch(err => {
  console.error('TTS failed:', err && err.message ? err.message : err);
  process.exit(1);
});
