// openWakeWord streaming pipeline for onnxruntime-web (browser or Node).
// 16 kHz audio -> melspectrogram.onnx -> embedding_model.onnx (76 mel frames -> 96-d, every 80 ms)
// -> wake model (last 16 embeddings = 1.28 s) -> score 0..1.
export const CHUNK = 1280; // 80 ms at 16 kHz

export class WakePipeline {
  constructor(ort, sessions) {
    this.ort = ort;
    this.mel = sessions.mel; this.emb = sessions.emb; this.wake = sessions.wake;
    this.reset();
  }
  static async create(ort, { mel, emb, wake }, opts = {}) {
    const o = { executionProviders: ["wasm"], graphOptimizationLevel: "all", ...opts };
    const [m, e, w] = await Promise.all([mel, emb, wake].map((src) => ort.InferenceSession.create(src, o)));
    return new WakePipeline(ort, { mel: m, emb: e, wake: w });
  }
  async setWake(src) { this.wake = await this.ort.InferenceSession.create(src, { executionProviders: ["wasm"] }); }
  reset() {
    this.raw = new Float32Array(0);   // pending samples (int16 scale)
    this.tail = new Float32Array(480); // 3 hops of context for the mel model
    this.melBuf = [];                  // array of Float32Array(32)
    this.embBuf = [];                  // array of Float32Array(96)
  }
  // feed int16-scale float samples at 16 kHz; returns array of {score, ms} for each completed 80 ms frame
  async push(samples) {
    const all = new Float32Array(this.raw.length + samples.length);
    all.set(this.raw); all.set(samples, this.raw.length);
    const out = []; let off = 0;
    while (all.length - off >= CHUNK) {
      const chunk = all.subarray(off, off + CHUNK); off += CHUNK;
      const t0 = performance.now();
      const score = await this._frame(chunk);
      out.push({ score, ms: performance.now() - t0 });
    }
    this.raw = all.slice(off);
    return out;
  }
  async _frame(chunk) {
    const T = this.ort.Tensor;
    const inp = new Float32Array(480 + CHUNK); inp.set(this.tail); inp.set(chunk, 480);
    this.tail = inp.slice(inp.length - 480);
    const mr = await this.mel.run({ [this.mel.inputNames[0]]: new T("float32", inp, [1, inp.length]) });
    const md = mr[this.mel.outputNames[0]].data; const nf = md.length / 32;
    for (let f = 0; f < nf; f++) { const v = new Float32Array(32); for (let k = 0; k < 32; k++) v[k] = md[f * 32 + k] / 10 + 2; this.melBuf.push(v); }
    if (this.melBuf.length > 120) this.melBuf.splice(0, this.melBuf.length - 120);
    if (this.melBuf.length < 76) return 0;
    const win = new Float32Array(76 * 32); const s = this.melBuf.length - 76;
    for (let i = 0; i < 76; i++) win.set(this.melBuf[s + i], i * 32);
    const er = await this.emb.run({ [this.emb.inputNames[0]]: new T("float32", win, [1, 76, 32, 1]) });
    this.embBuf.push(Float32Array.from(er[this.emb.outputNames[0]].data));
    if (this.embBuf.length > 16) this.embBuf.shift();
    if (this.embBuf.length < 16) return 0;
    const feat = new Float32Array(16 * 96); this.embBuf.forEach((e, i) => feat.set(e, i * 96));
    const wr = await this.wake.run({ [this.wake.inputNames[0]]: new T("float32", feat, [1, 16, 96]) });
    return wr[this.wake.outputNames[0]].data[0];
  }
}
