# sheet.py: compose the frames listed in a json file ({files:[{f,label}], cols, out}) into one contact sheet with captions. Used by test/shot-assign.mjs.
import json, sys
from PIL import Image, ImageDraw
d = json.load(open(sys.argv[1]))
ims = [(Image.open(x['f']).convert('RGB'), x['label']) for x in d['files']]
cols = d['cols']; rows = (len(ims) + cols - 1) // cols
w = max(i.width for i, _ in ims); h = max(i.height for i, _ in ims)
scale = min(1.0, 1440 / (cols * w))
cw, ch = int(w * scale), int(h * scale); cap = 22
sheet = Image.new('RGB', (cols * cw, rows * (ch + cap)), (24, 24, 24)); dr = ImageDraw.Draw(sheet)
for n, (im, label) in enumerate(ims):
    x, y = (n % cols) * cw, (n // cols) * (ch + cap)
    sheet.paste(im.resize((cw, ch), Image.LANCZOS), (x, y + cap)); dr.text((x + 6, y + 5), f'{n + 1}. {label}', fill=(230, 230, 230))
sheet.save(d['out'], quality=86)
