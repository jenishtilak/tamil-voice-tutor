import * as ort from "./repo/wakeword/ort/ort.wasm.min.mjs";
import { WakePipeline } from "./repo/wakeword/ww-core.js";
import fs from "node:fs";
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL("./repo/wakeword/ort/", import.meta.url).href;
const M = "./repo/wakeword/models/";
const rd = (f) => new Uint8Array(fs.readFileSync(f));
const wakeFile = process.argv[2] || M + "hey_teacher.onnx";
const pipe = await WakePipeline.create(ort, { mel: rd(M + "melspectrogram.onnx"), emb: rd(M + "embedding_model.onnx"), wake: rd(wakeFile) });
const man = JSON.parse(fs.readFileSync("/tmp/wwp/eval/manifest.json"));
const lat = [];
for (const c of man) {
  const b = fs.readFileSync(c.file); const i16 = new Int16Array(b.buffer, b.byteOffset, b.length / 2);
  const x = new Float32Array(16000 * 2 + i16.length + 16000); x.set(Float32Array.from(i16), 32000);
  pipe.reset(); let mx = 0;
  for (let o = 0; o < x.length; o += 1280) { for (const r of await pipe.push(x.subarray(o, o + 1280))) { mx = Math.max(mx, r.score); lat.push(r.ms); } }
  console.log(c.label.padEnd(4), mx.toFixed(3).padStart(6), " ", c.name);
}
lat.sort((a, b) => a - b);
console.log("frames", lat.length, "latency ms/frame median", lat[lat.length >> 1].toFixed(2), "p95", lat[Math.floor(lat.length * 0.95)].toFixed(2));
