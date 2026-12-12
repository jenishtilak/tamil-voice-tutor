import sys, json, random, numpy as np, multiprocessing as mp, wave
from scipy.signal import resample_poly
from piper import PiperVoice, SynthesisConfig
V="/workspace/hackathon/wakeword-proto/voices/"
def init(): pass
_voices={}
def synth(job):
    vname,text,spk,ls,ns,seed=job
    if vname not in _voices: _voices[vname]=PiperVoice.load(V+vname+".onnx")
    v=_voices[vname]
    cfg=SynthesisConfig(speaker_id=spk,length_scale=ls,noise_scale=ns,noise_w_scale=0.8)
    a=np.concatenate([c.audio_int16_array for c in v.synthesize(text,cfg)])
    sr=v.config.sample_rate
    a=resample_poly(a.astype(np.float32),16000,sr) if sr!=16000 else a.astype(np.float32)
    return np.clip(a,-32768,32767).astype(np.int16)
if __name__=="__main__":
    jobs=json.load(open(sys.argv[1])); out=sys.argv[2]
    with mp.Pool(8) as p: res=p.map(synth,jobs,chunksize=4)
    np.save(out,np.array(res,dtype=object),allow_pickle=True)
    print("done",len(res))
