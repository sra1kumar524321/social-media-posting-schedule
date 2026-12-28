# Cuts the subject out of a photo. Usage: python cutout.py model.onnx photo.jpg out.png
import sys,numpy as np,onnxruntime as ort
from PIL import Image
m,src,out=sys.argv[1:4]
im=Image.open(src).convert('RGB'); s=ort.InferenceSession(m,providers=['CPUExecutionProvider'])
x=np.asarray(im.resize((1024,1024),Image.LANCZOS),np.float32); x=(x/max(x.max(),1e-6)-0.5)/1.0
y=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)})[0][0,0]
y=(y-y.min())/(y.max()-y.min()); a=Image.fromarray((y*255).astype('uint8')).resize(im.size,Image.LANCZOS)
im.putalpha(a); im.save(out)
