# Wake-word prototype ("Hey Teacher")

Standalone page: `wakeword/index.html`. Mic -> AudioWorklet (resample to 16 kHz) -> openWakeWord pipeline in onnxruntime-web (wasm, vendored in `ort/`):
melspectrogram.onnx -> embedding_model.onnx (96-d every 80 ms) -> wake model on the last 16 embeddings (1.28 s) -> score.

Models
- `melspectrogram.onnx`, `embedding_model.onnx`: openWakeWord v0.5.1 release (David Scripka), Apache-2.0.
- `hey_teacher.onnx`: custom 1536-64-64-1 MLP trained here on openWakeWord embeddings of Piper TTS clips (US LibriTTS-R multi-speaker, UK Alba, Hindi and Malayalam voices for Indian accent) plus near-miss phrases, Harvard sentences and noise. Training scripts in `train/`.
- `hey_jarvis_v0.1.onnx`: openWakeWord pretrained stand-in, CC BY-NC-SA 4.0 (non-commercial).
- onnxruntime-web 1.20.1, MIT.

Add `?model=jarvis` to start on the stand-in model.
