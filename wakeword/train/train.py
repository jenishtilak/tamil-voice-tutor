import numpy as np, onnx, sys
from onnx import helper, TensorProto, numpy_helper
from sklearn.neural_network import MLPClassifier
Xtr=np.load("/tmp/wwp/X_train.npy").astype(np.float32).reshape(-1,1536); ytr=np.load("/tmp/wwp/y_train.npy")
Xte=np.load("/tmp/wwp/X_test.npy").astype(np.float32).reshape(-1,1536); yte=np.load("/tmp/wwp/y_test.npy")
pos=np.where(ytr==1)[0]; neg=np.where(ytr==0)[0]
rep=max(1,int(len(neg)/len(pos)/3))
idx=np.concatenate([neg,np.tile(pos,rep)]); np.random.seed(0); np.random.shuffle(idx)
print("train pos",len(pos),"neg",len(neg),"rep",rep)
clf=MLPClassifier(hidden_layer_sizes=(64,64),alpha=1e-3,batch_size=512,learning_rate_init=1e-3,max_iter=40,early_stopping=True,validation_fraction=0.1,n_iter_no_change=6,random_state=0,verbose=False)
clf.fit(Xtr[idx],ytr[idx])
p=clf.predict_proba(Xte)[:,1]
for t in (0.3,0.5,0.7,0.9):
    print(f"thr {t}: test recall(windows) {np.mean(p[yte==1]>=t):.3f}  false-pos windows {np.mean(p[yte==0]>=t):.4f} ({int(np.sum(p[yte==0]>=t))}/{int(np.sum(yte==0))})")
# export ONNX: [1,16,96] -> flatten -> MLP -> sigmoid -> [1,1]
W=clf.coefs_; B=clf.intercepts_
nodes=[helper.make_node("Flatten",["input"],["h0"],axis=1)]; inits=[]; h="h0"
for i,(w,b) in enumerate(zip(W,B)):
    inits+= [numpy_helper.from_array(w.astype(np.float32),f"W{i}"),numpy_helper.from_array(b.astype(np.float32),f"B{i}")]
    nodes.append(helper.make_node("Gemm",[h,f"W{i}",f"B{i}"],[f"g{i}"])); h=f"g{i}"
    if i<len(W)-1: nodes.append(helper.make_node("Relu",[h],[f"r{i}"])); h=f"r{i}"
nodes.append(helper.make_node("Sigmoid",[h],["score"]))
g=helper.make_graph(nodes,"hey_teacher",[helper.make_tensor_value_info("input",TensorProto.FLOAT,[1,16,96])],[helper.make_tensor_value_info("score",TensorProto.FLOAT,[1,1])],inits)
m=helper.make_model(g,opset_imports=[helper.make_opsetid("",13)],producer_name="tamil-voice-tutor"); m.ir_version=8
onnx.checker.check_model(m); onnx.save(m,sys.argv[1] if len(sys.argv)>1 else "/tmp/wwp/hey_teacher.onnx")
import onnxruntime as ort
s=ort.InferenceSession(sys.argv[1] if len(sys.argv)>1 else "/tmp/wwp/hey_teacher.onnx")
print("onnx check diff", float(np.abs(s.run(None,{"input":Xte[:5].reshape(5,16,96)[:1]})[0][0,0]-p[0])))
