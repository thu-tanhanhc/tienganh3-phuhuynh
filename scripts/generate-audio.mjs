import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const curriculumPath = path.join(rootDir, 'src', 'data', 'curriculum.json');
const audioDir = path.join(rootDir, 'public', 'audio');
const manifestPath = path.join(rootDir, 'src', 'data', 'audio-manifest.json');

const PRIMARY_VOICE = process.env.TTS_VOICE || 'en-GB-MaisieNeural';
const FALLBACK_VOICE = 'en-US-AnaNeural';
const CONCURRENCY = Number(process.env.TTS_CONCURRENCY || 5);

function normalizeKey(text) {
  return text.replace(/\s+/g, ' ').trim().toLowerCase();
}

function hashKey(key) {
  return crypto.createHash('sha1').update(key, 'utf8').digest('hex').slice(0, 12);
}

function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function collectTexts(curriculum) {
  const map = new Map(); // normalizedKey -> originalText

  const add = (text) => {
    if (!text || typeof text !== 'string') return;
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (!cleaned) return;
    const key = normalizeKey(cleaned);
    if (!map.has(key)) {
      map.set(key, cleaned);
    }
  };

  for (const unit of curriculum.units) {
    add(unit.titleEn);

    for (const v of unit.vocabulary) {
      add(v.ttsWord);
      add(v.example);
    }

    for (const sp of unit.sentencePatterns) {
      for (const line of sp.dialogue) {
        add(line.text);
      }
    }

    for (const ph of unit.phonics.items) {
      add(ph.word);
      add(ph.sentence);
    }

    if (unit.chant?.ttsText) {
      add(unit.chant.ttsText);
    }
  }

  return Array.from(map.entries()).map(([key, text]) => ({
    key,
    text,
    filename: `${hashKey(key)}.mp3`,
  }));
}

async function synthesizeToBuffer(tts, text) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    const { audioStream } = tts.toStream(escapeXml(text));
    const timer = setTimeout(() => {
      reject(new Error('Synthesis timeout'));
    }, 20000);

    audioStream.on('data', (chunk) => chunks.push(chunk));
    audioStream.on('end', () => {
      clearTimeout(timer);
      const buf = Buffer.concat(chunks);
      if (buf.length < 300) {
        reject(new Error(`Audio buffer too small (${buf.length} bytes)`));
      } else {
        resolve(buf);
      }
    });
    audioStream.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

async function createTtsClient(voice) {
  const tts = new MsEdgeTTS({ connectionTimeoutMs: 12000, synthesisTimeoutMs: 25000 });
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  return tts;
}

async function main() {
  const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf8'));
  const items = collectTexts(curriculum);
  fs.mkdirSync(audioDir, { recursive: true });

  console.log(`Total unique audio clips needed: ${items.length}`);

  // Determine which voice works
  let activeVoice = PRIMARY_VOICE;
  try {
    const probe = await createTtsClient(PRIMARY_VOICE);
    await synthesizeToBuffer(probe, 'Hello');
    probe.close();
    console.log(`Using Edge TTS voice: ${activeVoice}`);
  } catch (err) {
    console.warn(`Primary voice ${PRIMARY_VOICE} failed (${err.message}), trying ${FALLBACK_VOICE}...`);
    activeVoice = FALLBACK_VOICE;
    const probe = await createTtsClient(FALLBACK_VOICE);
    await synthesizeToBuffer(probe, 'Hello');
    probe.close();
    console.log(`Using Edge TTS fallback voice: ${activeVoice}`);
  }

  const todo = items.filter((item) => {
    const fp = path.join(audioDir, item.filename);
    return !fs.existsSync(fp) || fs.statSync(fp).size < 300;
  });

  console.log(`Already cached: ${items.length - todo.length}, to generate: ${todo.length}`);

  let nextIdx = 0;
  let completed = 0;
  const failed = [];

  async function worker(workerId) {
    let tts = null;
    const ensureClient = async () => {
      if (!tts) {
        tts = await createTtsClient(activeVoice);
      }
      return tts;
    };
    const resetClient = () => {
      if (tts) {
        try {
          tts.close();
        } catch {
          // ignore
        }
        tts = null;
      }
    };

    while (true) {
      const idx = nextIdx++;
      if (idx >= todo.length) break;
      const item = todo[idx];
      const outFile = path.join(audioDir, item.filename);

      let success = false;
      for (let attempt = 1; attempt <= 4; attempt++) {
        try {
          const client = await ensureClient();
          const buf = await synthesizeToBuffer(client, item.text);
          fs.writeFileSync(outFile, buf);
          success = true;
          break;
        } catch (err) {
          resetClient();
          if (attempt === 4) {
            failed.push({ text: item.text, error: err.message });
          } else {
            await new Promise((r) => setTimeout(r, 400 * attempt));
          }
        }
      }

      completed++;
      if (completed % 25 === 0 || completed === todo.length) {
        console.log(`[Progress] ${completed}/${todo.length} generated (worker ${workerId})`);
      }
    }

    resetClient();
  }

  const workers = Array.from({ length: Math.min(CONCURRENCY, Math.max(1, todo.length)) }, (_, i) =>
    worker(i + 1)
  );
  await Promise.all(workers);

  // Build manifest only for valid MP3 files on disk
  const manifest = {};
  let totalBytes = 0;
  for (const item of items) {
    const fp = path.join(audioDir, item.filename);
    if (fs.existsSync(fp)) {
      const stat = fs.statSync(fp);
      if (stat.size >= 300) {
        manifest[item.key] = item.filename;
        totalBytes += stat.size;
      }
    }
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  console.log(
    `Done! Manifest entries: ${Object.keys(manifest).length}/${items.length} (${(
      totalBytes /
      (1024 * 1024)
    ).toFixed(2)} MB total)`
  );

  if (failed.length > 0) {
    console.warn(`Failed items (${failed.length}):`);
    for (const f of failed.slice(0, 10)) {
      console.warn(`  - "${f.text}": ${f.error}`);
    }
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Fatal audio generation error:', err);
  process.exit(1);
});
