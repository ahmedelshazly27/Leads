"""Overlays, grade, sound and final cut. python3 edit.py <frames dir> <out.mp4> [--sheet shots...]"""
import sys, json, math, os, subprocess, wave, re
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = '/home/user/Leads/redesigns/flexilab/site/public/sites/flexilab/fonts/'; HERE = os.path.dirname(os.path.abspath(__file__))
src, out = sys.argv[1], sys.argv[2]; W, H, FPS = 1920, 804, 24
sim = json.load(open('/tmp/claude-0/s/969164305617/scratchpad/sim.json')); R = sim['RATE']
CREAM, CORAL, MUTE = (246, 243, 236), (228, 90, 71), (168, 165, 159)
def font(kind, size, wght=400):
    f = ImageFont.truetype(D + ('GeistMono' if kind == 'm' else 'Geist') + '-VariableFont_wght.ttf', size); f.set_variation_by_axes([wght]); return f
F = {'title': font('s', 62), 'big': font('s', 118), 'sub': font('s', 25), 'mono': font('m', 17), 'num': font('m', 25, 500), 'tiny': font('m', 14), 'word': font('s', 25, 500), 'end': font('s', 92, 500), 'idx': font('m', 17, 500)}
ORDER = re.findall(r"^ \('([A-Z])', (\d+),", open(HERE + '/film.py').read(), re.M); CUTS = [(k, int(n)) for k, n in ORDER] + [('O', 60)]
IMPACT = [(6,0),(7,0),(6,13),(7,13),(1,1),(12,1),(1,12),(12,12),(3,3),(10,3),(3,10),(10,10),(6,3),(7,3),(6,10),(7,10),(0,6),(0,7),(3,6),(3,7),(6,6),(7,6),(6,7),(7,7),(10,6),(10,7),(13,6),(13,7)]
def ease(u): u = max(0, min(1, u)); return 1 - (1-u)**4
def at(a, t): return a[max(0, min(len(a)-1, int(t*R)))]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); VIG = (1 - .34*np.clip(((xx/W - .5)**2*1.5 + (yy/H - .5)**2*1.2)*2.1, 0, 1))[..., None]

class Pen:
    def __init__(s): s.im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def mark(s, x, y, u, c, n=99):
        for i, (a, b) in enumerate(IMPACT[:n]): s.d.rectangle((x + a*u, y + b*u, x + (a+1)*u - max(1, u*.1), y + (b+1)*u - max(1, u*.1)), fill=c)
    def rise(s, x, y, text, f, u, c=CREAM, anchor='ls'):
        """text rising out of a mask"""
        if u <= 0: return
        l, t, r, b = (round(v) for v in s.d.textbbox((x, y), text, font=f, anchor=anchor)); pad = 8; h = b - t + 2*pad
        m = Image.new('RGBA', (r - l + 2*pad, h), (0, 0, 0, 0)); ImageDraw.Draw(m).text((pad + x - l, pad + y - t + (1 - ease(u))*h), text, font=f, fill=c, anchor=anchor); s.im.alpha_composite(m, (int(l - pad), int(t - pad)))
    def tag(s, p, text, val, u, dx=70, dy=-70, c=CREAM):
        """label tied to a tracked point"""
        x, y, z = p[0]*W, (1 - p[1])*H, p[2]
        if z < 0 or not (20 < x < W-20 and 70 < y < H-20) or u <= 0: return
        e = ease(u); s.d.rectangle((x-5, y-5, x+5, y+5), outline=c, width=2); s.d.rectangle((x-1, y-1, x+1, y+1), fill=c)
        X, Y = x + dx*e, y + dy*e; s.d.line((x + (6 if dx > 0 else -6), y + (-6 if dy < 0 else 6), X, Y), fill=c, width=2)
        if u < .45: return
        w = max(s.d.textlength(text, F['tiny']), s.d.textlength(val, F['num'])) + 28; X0 = X if dx > 0 else X - w; Y0 = Y - 62 if dy < 0 else Y
        s.d.rectangle((X0, Y0, X0 + w, Y0 + 62), fill=(10, 10, 11, 205)); s.d.rectangle((X0, Y0, X0 + 3, Y0 + 62), fill=c)
        s.d.text((X0 + 16, Y0 + 10), text, font=F['tiny'], fill=MUTE); s.d.text((X0 + 16, Y0 + 28), val, font=F['num'], fill=c)
    def panel(s, x, y, w, h, title): s.d.rectangle((x, y, x+w, y+h), fill=(10, 10, 11, 190)); s.d.line((x, y, x+w, y), fill=(246, 243, 236, 80)); s.d.text((x+16, y+13), title, font=F['tiny'], fill=MUTE)
    def trace(s, x, y, w, h, v, lo, hi, u, c, wd=2):
        n = max(2, int(len(v)*u)); s.d.line([(x + w*i/(len(v)-1), y + h - h*max(0, min(1, (a - lo)/(hi - lo)))) for i, a in enumerate(v[:n])], fill=c, width=wd)

TITLES = {'F': ('01', 'Test infrastructure', 'Connect, automate and record'), 'H': ('02', 'Machine health', 'Learn what normal looks like'), 'J': ('03', 'AI behaviour', 'Change the conditions, find the failure'), 'L': ('04', 'Battery and inverter', 'Every cell, watched')}
def overlay(k, f, n, info):
    p = Pen(); d = p.d; i = info[f] if info else {'t': 0, 'p': {}}; t = i['t']; P = i['p']
    p.mark(48, 40, 2, CREAM); d.text((88, 41), 'afterwave', font=F['word'], fill=CREAM)
    lab = f'SIMULATION   T+{t:05.2f} S'; d.text((W - 48, 45), lab, font=F['mono'], fill=MUTE, anchor='ra')
    if k in TITLES:
        a, b, c = TITLES[k]; Y = H - 96; p.rise(50, Y - 72, a, F['idx'], (f+1)/7, CORAL); p.rise(48, Y, b, F['title'], f/8); p.rise(50, Y + 42, c, F['sub'], (f-3)/8, MUTE)
    if k == 'E': p.rise(48, H - 72, 'Machines change.', F['big'], (f+1)/9)
    if k == 'F':
        p.tag(P['motor'], 'SPEED', f"{at(sim['dyno']['rpm'], t):,.0f} rpm", (f-4)/8, 60, -46); p.tag(P['load'], 'LOAD', f"{at(sim['dyno']['torque'], t):.1f} Nm", (f-8)/8, -80, -40)
        X, Y = W - 548, H - 190; p.panel(X, Y, 500, 142, 'SPEED STEPS'); s = sim['dyno']['rpm'][::8]; u = t/24; p.trace(X+16, Y+46, 468, 78, s, 0, 6400, 1, (246, 243, 236, 70)); p.trace(X+16, Y+46, 468, 78, s, 0, 6400, u, CORAL, 3); d.line((X+16+468*u, Y+40, X+16+468*u, Y+128), fill=CREAM)
    if k == 'G': p.tag(P['ring'], 'TORQUE FLANGE', f"{at(sim['dyno']['torque'], t):.1f} Nm", (f-2)/7, 150, -90)
    if k in 'HI':
        he = sim['health']; X, Y, w = W - 700, H - 214, 652; hot = t >= he['detectedAt']; p.panel(X, Y, w, 166, 'JOINT 3 VIBRATION'); r = he['waveRate']; b = int(t*r); s = he['wave'][max(0, b - 1500):b:2]
        p.trace(X+16, Y+40, w-32, 110, s, -.8, .8, 1, CORAL if hot else CREAM, 2); v = at(he['rms'], t); d.text((X+w-16, Y+11), f"RMS {v:.3f}  LIMIT {he['limit']:.3f}", font=F['mono'], fill=CORAL if hot else CREAM, anchor='ra')
        if k == 'I':
            p.tag(P['j3'], 'JOINT 3', 'CHANGE' if hot else 'NORMAL', (f-1)/7, 90, -70, CORAL if hot else CREAM)
            if hot:
                g = next(j for j, q in enumerate(info) if q['t'] >= he['detectedAt']); u = (f - g + 1)/6
                p.rise(48, H - 96, 'Change detected', F['title'], u, CORAL); p.rise(50, H - 54, f"{he['detectedAt']:.2f} s into the run", F['sub'], u - .3, MUTE)
    if k == 'J':
        S = sim['scenarios']; m = min(240, int((f+1)/44*240)); X, Y, q = W - 556, 120, 24; p.panel(X - 16, Y - 48, 540, 366, 'SCENARIOS'); d.text((X + 508, Y - 37), f"{m} RUN   {sum(not s['b'] for s in S[:m])} FAILED", font=F['mono'], fill=CREAM, anchor='ra')
        for j, s in enumerate(S[:m]): x, y = X + j%20*25.4, Y + j//20*25; d.rectangle((x, y, x+q-3, y+q-4), fill=(246, 243, 236, 52) if s['b'] else CORAL)
        c = S[i['hop']*3 % 80]; p.tag(P['obj0'], 'LIGHT / COVER', f"{c['light']*100:.0f}% / {c['cover']*100:.0f}%", 1, -90, 60)
    if k == 'K':
        for j in range(6):
            q = P[f'obj{j}']; x, y = q[0]*W, (1-q[1])*H; z = q[2]; c = CORAL if j == 0 else CREAM
            if z < .05 or not (-60 < x < W+60 and -60 < y < H+60) or y > H*.72 or f < 2 + j: continue
            a = (.07 if j == 0 else .06)*W*17/36/z; g = a*.35
            for sx in (-1, 1):
                for sy in (-1, 1): d.line((x+sx*a, y+sy*(a-g), x+sx*a, y+sy*a, x+sx*(a-g), y+sy*a), fill=c, width=3)
            d.text((x-a, y-a-26), 'TARGET' if j == 0 else f'OBJECT {j}', font=F['mono'], fill=(150, 40, 25) if j == 0 else (20, 20, 22))
        p.rise(48, H - 54, 'What the robot sees', F['title'], (f+1)/7)
    if k == 'L':
        T = at(sim['pack']['temp'], t); hot = T[7] - T[0] > 5; p.tag(P['cell'], 'CELL 08', f'{T[7]:.1f} °C', (f-3)/8, 60, 90, CORAL if hot else CREAM)
        X, Y = W - 548, 104; p.panel(X, Y, 500, 176, 'CELL TEMPERATURE'); temps = sim['pack']['temp'][::12]; u = max(.02, t/24)
        for c in range(12): p.trace(X+16, Y+44, 468, 116, [q[c] for q in temps], 24, 48, u, CORAL if c == 7 else (246, 243, 236, 110), 3 if c == 7 else 1)
    if k == 'M': p.rise(48, H - 54, 'Every test, one record', F['title'], (f-6)/9); p.tag(P['rack'], 'STATIONS CONNECTED', '4 of 4', (f-20)/8, 110, 40)
    if k == 'N': p.rise(48, H - 72, 'Tests should notice.', F['big'], (f-6)/10)
    return p.im
def card(f):
    im = Image.new('RGB', (W, H), (10, 10, 11)); p = Pen(); a = ease((f-2)/10); p.mark(W/2 - 300, H/2 - 74, 6, CREAM, int(1 + 28*min(1, f/10))); p.rise(W/2 - 190, H/2 - 2, 'afterwave', F['end'], (f-4)/9)
    p.rise(W/2, H/2 + 92, 'The test infrastructure behind intelligent machines', F['sub'], (f-10)/9, MUTE, 'ms'); p.rise(W/2, H/2 + 136, 'afterwave.org', F['mono'], (f-14)/9, CREAM, 'ms'); im.paste(p.im, (0, 0), p.im)
    if f > 48: im = Image.blend(im, Image.new('RGB', (W, H)), (f-48)/11)
    return im
def frame(a):
    idx, k, f, n = a
    if k == 'O': im = card(f)
    else:
        info = json.load(open(f'{src}/{k}.json')); im = Image.open(f'{src}/{k}{f:03d}.jpg').convert('RGB'); w, h = im.size
        z = 1 + .075*(1 - ease((f+1)/7)) + .0006*f; cw, ch = w/z, h/z; im = im.resize((W, H), Image.LANCZOS, box=((w-cw)/2, (h-ch)/2, (w+cw)/2, (h+ch)/2)).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
        # overlay points move with the punch-in
        q = info[f]['p']; [v.__setitem__(slice(0, 2), [.5 + (v[0]-.5)*z, .5 + (v[1]-.5)*z]) for v in q.values()]
        x = np.asarray(im, np.float32)/255; x = np.clip(x*1.06 - .012, 0, 1); x = x + .22*(x*x*(3-2*x) - x); x *= VIG
        x *= (1 - .45*np.clip((.17 - yy/H)/.17, 0, 1))[..., None]
        if k in 'EHIJLKFNM': x *= (1 - .62*np.clip((yy/H - .58)/.42, 0, 1)*np.clip(1.25 - xx/W*1.5, 0, 1))[..., None]
        if k == 'N': x *= (1 - .72*ease((f-4)/12)*np.clip((yy/H - .6)/.16, 0, 1))[..., None]
        x += np.random.default_rng(idx).normal(0, .0075, (H, W, 1)).astype(np.float32)
        if f == 0 and idx: x = x*1.25 + .03
        im = Image.fromarray((np.clip(x, 0, 1)*255).astype(np.uint8)); ov = overlay(k, f, n, info); im.paste(ov, (0, 0), ov)
    return idx, im
def raw(a): i, im = frame(a); return im.tobytes()

def sound(path, total):
    sr = 48000; N = int(sr*total/FPS); t = np.arange(N)/sr; L = np.zeros(N); rng = np.random.default_rng(3); starts = np.cumsum([0] + [n for _, n in CUTS])/FPS
    def add(at, s, g=1.):
        i = int(at*sr); m = min(len(s), N - i)
        if m > 0: L[i:i+m] += s[:m]*g
    tt = lambda d: np.arange(int(d*sr))/sr
    lp = lambda x, k: np.convolve(x, np.ones(k)/k, 'same')
    kick = lambda: (lambda u: np.sin(2*np.pi*(46*u + 26*(1 - np.exp(-u*28))/28*4))*np.exp(-u*9))(tt(.45)); tick = lambda: (lambda u: rng.normal(size=len(u))*np.exp(-u*210))(tt(.05))
    boom = lambda: (lambda u: (np.sin(2*np.pi*34*u + 3*np.exp(-u*6)) + .35*lp(rng.normal(size=len(u)), 60))*np.exp(-u*2.4))(tt(2.)); end = starts[-2]
    for b in np.arange(0, end - .01, .5): add(b, kick(), .55 if b >= starts[4] else .32)
    for b in np.arange(starts[5], end - .01, .125): add(b, tick(), .05 if round(b*8) % 2 else .11)
    for s in starts[:-1]: add(s, (lambda u: np.diff(lp(rng.normal(size=len(u)), 5), prepend=0)*np.exp(-u*22))(tt(.25)), .7)
    for j in (4, 5, 7, 9, 11, 13, 14): add(starts[j], boom(), .5)
    for j in (4, 5, 13, 14):  # risers into the big cuts
        d = 1.; u = tt(d); add(max(0, starts[j] - d), lp(rng.normal(size=len(u)), 9)*(u/d)**3, .5)
    for i, f0 in enumerate((41.2, 61.7, 82.4)): L += .055*np.sin(2*np.pi*f0*t + .6*np.sin(2*np.pi*.13*t + i))*np.minimum(1, t/1.5)
    rpm = np.interp(t, [0, 1.5, 5, 6, 8, 8.4, end], [1500, 3000, 3000, 6000, 6000, 2400, 2400]); ph = np.cumsum(rpm/60*4)/sr*2*np.pi; g = np.interp(t, [0, .3, 1.4, 1.6, 4.9, 5, 7.9, 8.1], [.2, 1, 1, .12, .12, 1, 1, 0]); L += .035*g*(np.sin(ph) + .5*np.sin(2*ph) + .25*np.sin(3.01*ph))
    al = starts[8] + next(j for j, q in enumerate(json.load(open(f'{src}/I.json'))) if q['t'] >= sim['health']['detectedAt'])/FPS
    for j in range(2): u = tt(.09); add(al + j*.14, np.sin(2*np.pi*880*u)*np.sin(np.pi*u/.09), .2)
    L *= np.interp(t, [0, .02, total/FPS - .6, total/FPS], [0, 1, 1, 0]); L = np.tanh(L*1.35); L *= .84/np.abs(L).max(); dl = int(.011*sr); Rr = .82*L + .18*np.roll(L, dl)
    w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.stack([L, Rr], 1)*32767).astype('<i2').tobytes()); w.close()

if __name__ == '__main__':
    jobs = []; i = 0
    for k, n in CUTS:
        for f in range(n): jobs.append((i, k, f, n)); i += 1
    if '--sheet' in sys.argv:
        ks = sys.argv[sys.argv.index('--sheet') + 1:]; jobs = [j for j in jobs if j[1] in ks and j[2] in (j[3]//4, j[3] - (20 if j[1] == 'O' else 2)) and (j[1] == 'O' or os.path.exists(f'{src}/{j[1]}{j[2]:03d}.jpg'))]; o = Image.new('RGB', (1930, 407*((len(jobs)+1)//2)))
        for n, j in enumerate(jobs): o.paste(frame(j)[1].resize((960, 402), Image.LANCZOS), (n%2*965, n//2*407))
        o.save(out); sys.exit()
    wav = out + '.wav'; sound(wav, len(jobs))
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out], stdin=subprocess.PIPE)
    with Pool(4) as p:
        for b in p.imap(raw, jobs, 4): ff.stdin.write(b)
    ff.stdin.close(); ff.wait(); os.remove(wav); print(len(jobs)/FPS, 's')
