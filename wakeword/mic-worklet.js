// Captures mic audio at the context rate and posts 16 kHz int16-scale Float32 blocks.
class Mic16k extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / 16000; this.pos = 0; this.acc = 0; this.n = 0;
    this.out = new Float32Array(1280); this.len = 0;
  }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      // box-filter decimation: average all input samples that fall into one 16 kHz output slot
      this.acc += ch[i]; this.n++; this.pos += 1;
      if (this.pos >= this.ratio) {
        this.pos -= this.ratio;
        this.out[this.len++] = Math.max(-1, Math.min(1, this.acc / this.n)) * 32767;
        this.acc = 0; this.n = 0;
        if (this.len === this.out.length) { this.port.postMessage(this.out.slice(0)); this.len = 0; }
      }
    }
    return true;
  }
}
registerProcessor("mic-16k", Mic16k);
