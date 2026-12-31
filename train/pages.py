"""Split a sideways tablet screenshot (2360 x 1640) of the archive.org book viewer into its two pages.
python3 train/pages.py SCREENSHOT.png LEFT_PAGE_NUMBER      -> pages/pNN.png
Keep the pictures private: the book is probably still under copyright."""
import os,sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('L'); left=int(sys.argv[2]); s=im.size[0]/2297; os.makedirs('pages',exist_ok=True)
for k,(x0,x1) in enumerate([(185,960),(1175,1945)]):
    im.crop((int(x0*s),int(262*s),int(x1*s),int(1470*s))).save(f'pages/p{left+k:02d}.png')
