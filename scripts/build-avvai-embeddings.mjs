// Build-time step for Avvai's Level 1 brain: embeds every lesson passage once with the same
// quantized MiniLM that ships in vendor/avvai/model, so the browser does not have to do it at startup.
// Usage: node scripts/build-avvai-embeddings.mjs   (needs @huggingface/transformers, e.g. NODE_PATH=<dir>/node_modules)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const Brain = require(path.join(root, 'js', 'avvai-brain.js'));
const lib = process.env.TRANSFORMERS_PATH || '@huggingface/transformers';
const tf = await import(lib.startsWith('/') ? pathToFileURL(lib).href : lib);
tf.env.allowRemoteModels = false;
tf.env.localModelPath = path.join(root, 'vendor', 'avvai') + '/';
const content = JSON.parse(fs.readFileSync(path.join(root, 'data', 'content.json'), 'utf8'));
const passages = Brain.buildPassages(content);
const extractor = await tf.pipeline('feature-extraction', 'model', { dtype: 'q8' });
const all = [];
let dim = 0;
for (let i = 0; i < passages.length; i += 32) {
  const out = await extractor(passages.slice(i, i + 32).map(Brain.passageText), { pooling: 'mean', normalize: true });
  dim = out.dims[out.dims.length - 1];
  for (const v of out.data) all.push(v);
}
const json = { model: 'Xenova/all-MiniLM-L6-v2 (q8)', dim, count: passages.length, sig: Brain.signature(passages), b64: Brain.encodeVectors(Float32Array.from(all)) };
const file = path.join(root, 'data', 'avvai-embeddings.json');
fs.writeFileSync(file, JSON.stringify(json));
console.log('wrote', file, fs.statSync(file).size, 'bytes,', passages.length, 'passages, dim', dim);
