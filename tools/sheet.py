# Contact sheet of test frames. Usage: python tools/sheet.py <frames folder> <out.png> [columns]
import sys, glob
from PIL import Image
f = sorted(glob.glob(sys.argv[1] + '/*.jpg')); c = int(sys.argv[3]) if len(sys.argv) > 3 else 7
s = Image.new('RGB', (c * 286, -(-len(f) // c) * 506), '#888')
for i, x in enumerate(f): s.paste(Image.open(x).resize((280, 498)), (i % c * 286, i // c * 506))
s.save(sys.argv[2])
