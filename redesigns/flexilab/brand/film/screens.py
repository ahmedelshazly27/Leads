"""Draws the three monitor images from the simulation run."""
import json, sys
from PIL import Image, ImageDraw, ImageFont
F = '/home/user/Leads/redesigns/flexilab/site/public/sites/flexilab/fonts/GeistMono-VariableFont_wght.ttf'
def make(sim, out):
    f = ImageFont.truetype(F, 20); W, H = 860, 480; res = []
    def plot(d, box, v, col, w=2):
        x0, y0, x1, y1 = box; lo, hi = min(v), max(v); n = len(v)
        d.line([(x0 + (x1-x0)*i/(n-1), y1 - (y1-y0)*(a-lo)/((hi-lo) or 1)) for i, a in enumerate(v)], fill=col, width=w)
        d.line((x0, y1 + 6, x1, y1 + 6), fill=(60, 58, 55))
    for k in range(3):
        im = Image.new('RGB', (W, H), (9, 9, 11)); d = ImageDraw.Draw(im)
        if k == 0:
            d.text((24, 20), 'POWERTRAIN   SPEED / TORQUE / TEMP', font=f, fill=(200, 196, 188))
            for j, (n, c) in enumerate((('rpm', (240, 236, 228)), ('torque', (230, 96, 77)), ('temp', (140, 136, 130)))): plot(d, (24, 70 + j*135, W-24, 175 + j*135), sim['dyno'][n][::6], c)
        if k == 1:
            d.text((24, 20), 'JOINT 3   VIBRATION', font=f, fill=(200, 196, 188)); plot(d, (24, 70, W-24, 290), sim['health']['wave'][::18], (230, 96, 77), 1); plot(d, (24, 330, W-24, 440), sim['health']['rms'][::6], (240, 236, 228), 3)
        if k == 2:
            d.text((24, 20), 'SCENARIOS   240', font=f, fill=(200, 196, 188))
            for i, s in enumerate(sim['scenarios']): x, y = 24 + i % 24*34, 70 + i//24*38; d.rectangle((x, y, x+27, y+30), fill=(56, 54, 52) if s['b'] else (230, 96, 77))
        p = f'{out}/screen{k}.png'; im.save(p); res.append(p)
    return res
