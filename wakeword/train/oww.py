import numpy as np, onnxruntime as ort
DL="/workspace/hackathon/wakeword-proto/dl/"
so=ort.SessionOptions(); so.intra_op_num_threads=1; so.inter_op_num_threads=1
mel=ort.InferenceSession(DL+"melspectrogram.onnx",so,providers=["CPUExecutionProvider"])
emb=ort.InferenceSession(DL+"embedding_model.onnx",so,providers=["CPUExecutionProvider"])
def melspec(x):
    x=np.asarray(x,dtype=np.float32)[None,:]
    m=mel.run(None,{mel.get_inputs()[0].name:x})[0].squeeze()
    return m/10+2
def embeddings(x):
    m=melspec(x)  # [frames,32]
    wins=[m[i:i+76] for i in range(0,m.shape[0]-75,8)]
    if not wins: return np.zeros((0,96),np.float32)
    w=np.stack(wins)[:,:,:,None].astype(np.float32)
    out=[]
    for i in range(0,len(w),64):
        out.append(emb.run(None,{emb.get_inputs()[0].name:w[i:i+64]})[0].reshape(-1,96))
    return np.concatenate(out)
def windows(e,n=16):
    return np.stack([e[i:i+n] for i in range(0,e.shape[0]-n+1)]) if e.shape[0]>=n else np.zeros((0,n,96),np.float32)
