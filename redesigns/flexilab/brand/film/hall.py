"""Afterwave test hall: one Blender model for the film and the interactive twin."""
import bpy, json, math, random
from mathutils import Vector, Matrix
FONT = '/home/user/Leads/redesigns/flexilab/site/public/sites/flexilab/fonts/'
ARM = dict(base=.62, upper=.66, fore=.62, tool=.3)
S = {'robot': (-6.3, 0), 'ai': (-2.1, 0), 'dyno': (2.2, .1), 'pack': (6.4, 0)}
random.seed(4)
M = {}

def mat(name, col, metal=0., rough=.5, emit=0., coat=0., noise=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; b = n['Principled BSDF']; c = (*col, 1)
    b.inputs['Base Color'].default_value = c; b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emit
    if noise:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3.2; t.inputs['Detail'].default_value = 7
        r = n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rough - noise; r.inputs['To Max'].default_value = rough + noise
        m.node_tree.links.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0], r.inputs['Value'])
        m.node_tree.links.new(r.outputs['Result'], b.inputs['Roughness'])
    M[name] = m; return m

def materials():
    mat('floor', (.05, .051, .054), 0, .27, noise=.14); mat('wall', (.075, .077, .082), 0, .65)
    mat('graphite', (.045, .047, .052), .3, .38); mat('dark', (.008, .008, .01), 0, .55)
    mat('steel', (.56, .57, .59), 1, .24); mat('brushed', (.33, .34, .36), 1, .38)
    mat('paint', (.68, .66, .62), 0, .34, coat=.35); mat('coral', (.78, .1, .055), 0, .38, coat=.3)
    mat('rubber', (.012, .012, .013), 0, .75); mat('copper', (.78, .33, .16), 1, .26)
    mat('mark', (.42, .41, .39), 0, .6); mat('cable', (.72, .12, .04), 0, .45)
    mat('led', (1, .13, .06), emit=9); mat('ledw', (1, .93, .84), emit=5); mat('lamp', (.93, .96, 1), emit=11)
    mat('data', (1, .07, .025), emit=1.5); mat('pulse', (1, .5, .3), emit=7); mat('glow', (1, .42, .18), emit=.7)

def finish(o, name, m, parent=None, bevel=0., smooth=True, seg=2):
    o.name = name
    if m: o.data.materials.clear(); o.data.materials.append(M[m])
    if smooth and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
        o.data.set_sharp_from_angle(angle=math.radians(32))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.harden_normals = True
    if parent: o.parent = parent
    return o

def meshobj(verts, faces):
    me = bpy.data.meshes.new('m'); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o); return o

def box(name, size, loc, m, parent=None, bevel=.006, rot=None):
    x, y, z = (s / 2 for s in size)
    v = [(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    o = meshobj(v, [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); o.location = loc
    if rot: o.rotation_euler = rot
    return finish(o, name, m, parent, bevel)

AX = {'x': Matrix.Rotation(math.pi/2, 4, 'Y'), 'y': Matrix.Rotation(-math.pi/2, 4, 'X'), 'z': Matrix.Identity(4)}
def cyl(name, r, d, loc, m, parent=None, axis='z', bevel=.004, n=48, r2=None, bore=0.):
    r2 = r if r2 is None else r2; v = []; f = []
    c = [(math.cos(2*math.pi*i/n), math.sin(2*math.pi*i/n)) for i in range(n)]
    for rr, z in ((r, -d/2), (r2, d/2)): v += [(rr*a, rr*b, z) for a, b in c]
    f += [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]
    if bore:
        for z in (-d/2, d/2): v += [(bore*a, bore*b, z) for a, b in c]
        f += [(2*n+(i+1) % n, 2*n+i, 3*n+i, 3*n+(i+1) % n) for i in range(n)]
        f += [((i+1) % n, i, 2*n+i, 2*n+(i+1) % n) for i in range(n)] + [(n+i, n+(i+1) % n, 3*n+(i+1) % n, 3*n+i) for i in range(n)]
    else: f += [tuple(reversed(range(n))), tuple(range(n, 2*n))]
    o = meshobj([tuple(AX[axis] @ Vector(p)) for p in v], f); o.location = loc
    return finish(o, name, m, parent, bevel)

def link(name, a, b, ra, rb, thick, m, parent, y=0, bevel=.018):
    """Rounded casting between two joints in the XZ plane."""
    a, b = Vector(a), Vector(b); d = b - a; L = d.length; th = math.atan2(d.y, d.x); g = math.acos((ra - rb) / L); pts = []
    for i in range(17): t = th + g + (2*math.pi - 2*g) * i / 16; pts.append((a.x + ra*math.cos(t), a.y + ra*math.sin(t)))
    for i in range(17): t = th - g + 2*g * i / 16; pts.append((b.x + rb*math.cos(t), b.y + rb*math.sin(t)))
    n = len(pts); v = [(p[0], -thick/2, p[1]) for p in pts] + [(p[0], thick/2, p[1]) for p in pts]
    f = [tuple(range(n)), tuple(reversed(range(n, 2*n)))] + [((i+1) % n, i, n+i, n+(i+1) % n) for i in range(n)]
    o = meshobj(v, f); o.location = (0, y, 0); return finish(o, name, m, parent, bevel, seg=3)

def tube(name, pts, r, m, parent=None, res=10):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 3; c.resolution_u = res
    s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); c.materials.append(M[m])
    if parent: o.parent = parent
    return o

def bolts(parent, center, R, n, axis, m='steel', r=.009, d=.012):
    for i in range(n):
        t = 2*math.pi*i/n + .2; p = AX[axis] @ Vector((R*math.cos(t), R*math.sin(t), 0))
        cyl('bolt', r, d, Vector(center) + p, m, parent, axis, .0015, 6)

def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o); o.location = loc; o.empty_display_size = .1
    if parent: o.parent = parent
    return o

def text(body, loc, size, m, rot=(0, 0, 0), font='Geist-VariableFont_wght.ttf', align='LEFT'):
    c = bpy.data.curves.new(body, 'FONT'); c.body = body; c.size = size; c.align_x = align; c.font = bpy.data.fonts.load(FONT + font, check_existing=True); c.extrude = .0005
    o = bpy.data.objects.new('text ' + body, c); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; c.materials.append(M[m]); return o

# ---------------------------------------------------------------- robot arm
def robot(key, x, y, camera=False):
    root = empty(key, (x, y, 0))
    box('plinth', (.62, .62, .1), (0, 0, .05), 'graphite', root, .012); bolts(root, (0, 0, .105), .27, 8, 'z', r=.014, d=.016)
    cyl('foot', .21, .16, (0, 0, .18), 'graphite', root, bevel=.012); cyl('ring', .2, .014, (0, 0, .268), 'coral', root)
    box('plug', (.12, .16, .1), (-.24, 0, .17), 'dark', root); tube('feed', [(-.3, 0, .17), (-.5, .1, .06), (-.8, .5, .03), (-1, 1.6, .03)], .018, 'rubber', root)
    j1 = empty(key + '_J1', (0, 0, ARM['base']), root)
    cyl('turret', .195, .15, (0, 0, -.27), 'paint', j1, bevel=.014); bolts(j1, (0, 0, -.19), .165, 12, 'z')
    link('shoulder', (0, -.16), (0, 0), .18, .15, .2, 'paint', j1, bevel=.03)
    j2 = empty(key + '_J2', (0, 0, 0), j1)
    for s in (-1, 1):
        cyl('hub2', .125, .07, (0, s*.135, 0), 'graphite', j2, 'y', .01); cyl('cap2', .085, .016, (0, s*.178, 0), 'steel', j2, 'y'); bolts(j2, (0, s*.172, 0), .104, 10, 'y', r=.007)
    U = ARM['upper']
    for s in (-1, 1): link('upper', (0, 0), (0, U), .118, .092, .055, 'paint', j2, y=s*.128, bevel=.014)
    link('upper core', (0, .13), (0, U - .12), .07, .06, .19, 'graphite', j2, bevel=.01)
    for s in (-1, 1): link('pocket', (0, .17), (0, U - .16), .044, .036, .006, 'dark', j2, y=s*.1565, bevel=.002)
    tube('dress', [(-.09, -.05, .05), (-.15, -.05, .25), (-.13, -.05, .5), (-.1, -.03, .68)], .017, 'rubber', j2)
    tube('dress', [(-.085, .03, .05), (-.142, .03, .25), (-.125, .03, .5), (-.1, .03, .68)], .012, 'cable', j2)
    j3 = empty(key + '_J3', (0, 0, U), j2)
    cyl('elbow', .1, .2, (0, 0, 0), 'graphite', j3, 'y', .01)
    for s in (-1, 1): cyl('cap3', .068, .02, (0, s*.166, 0), 'steel', j3, 'y'); bolts(j3, (0, s*.16, 0), .083, 8, 'y', r=.006)
    cyl('ring3', .102, .012, (0, .068, 0), 'coral', j3, 'y')
    F = ARM['fore']
    link('fore house', (-.12, .02), (.15, 0), .098, .088, .19, 'paint', j3, bevel=.03)
    cyl('motor4', .06, .1, (-.25, 0, .02), 'graphite', j3, 'x', .008)
    box('sensor J3', (.06, .035, .032), (.05, -.112, .035), 'dark', j3, .004); cyl('sensor led', .006, .006, (.065, -.131, .035), 'led', j3, 'y', 0, 12)
    tube('sensor wire', [(.02, -.112, .035), (-.05, -.13, .06), (-.12, -.08, .1), (-.2, -.02, .1)], .004, 'cable', j3)
    j4 = empty(key + '_J4', (0, 0, 0), j3)
    cyl('fore tube', .068, F - .28, ((F + .12)/2 + .0, 0, 0), 'paint', j4, 'x', .008, r2=.056); cyl('ring4', .078, .014, (.235, 0, 0), 'coral', j4, 'x')
    for s in (-1, 1): link('fork', (F - .16, 0), (F, 0), .048, .052, .026, 'paint', j4, y=s*.058, bevel=.008); cyl('cap5', .034, .012, (F, s*.076, 0), 'steel', j4, 'y')
    j5 = empty(key + '_J5', (F, 0, 0), j4)
    cyl('wrist', .046, .086, (0, 0, 0), 'graphite', j5, 'y'); cyl('wrist b', .044, .07, (0, 0, -.055), 'graphite', j5, 'z')
    j6 = empty(key + '_J6', (0, 0, -.09), j5)
    cyl('flange', .042, .018, (0, 0, -.009), 'steel', j6); box('grip body', (.066, .13, .07), (0, 0, -.054), 'graphite', j6, .008); box('grip line', (.068, .132, .006), (0, 0, -.036), 'coral', j6, 0)
    for s, n in ((-1, 'L'), (1, 'R')):
        g = empty(f'{key}_F{n}', (0, s*.045, -.09), j6); box('finger', (.024, .014, .1), (0, 0, -.05), 'steel', g, .003); box('pad', (.026, .008, .045), (0, -s*.008, -.082), 'rubber', g, .002)
    if camera:
        box('cam arm', (.012, .012, .09), (.06, 0, -.03), 'brushed', j6, .002); box('cam', (.05, .08, .032), (.092, 0, -.06), 'dark', j6, .006); cyl('lens', .014, .012, (.098, .018, -.08), 'steel', j6); cyl('lens g', .01, .004, (.098, .018, -.087), 'led', j6)
    return root

def table(name, x, y, sx, sy, h, parent=None, top='brushed'):
    box(name + ' top', (sx, sy, .04), (x, y, h - .02), top, parent, .005)
    n = int(sx / .1)
    for i in range(n): box('slot', (.012, sy*.98, .003), (x - sx/2 + (i + .5)*sx/n, y, h + .0002), 'dark', parent, 0)
    for a in (-1, 1):
        for b in (-1, 1): box('leg', (.06, .06, h - .04), (x + a*(sx/2 - .05), y + b*(sy/2 - .05), (h - .04)/2), 'graphite', parent, .004)
    box('rail', (sx - .1, .04, .04), (x, y - sy/2 + .05, .16), 'graphite', parent)

# ---------------------------------------------------------------- powertrain bench
def dyno(x, y):
    r = empty('dyno', (x, y, 0)); H = .95
    box('bed', (2.9, 1, .2), (0, 0, .48), 'brushed', r, .01)
    for i in range(6): box('t slot', (2.9, .022, .004), (0, -.4 + i*.16, .581), 'dark', r, 0)
    for a in (-1.2, 0, 1.2):
        for b in (-.36, .36): box('foot', (.16, .16, .3), (a, b, .23), 'graphite', r); cyl('mount', .1, .08, (a, b, .04), 'rubber', r)
    # motor under test
    cyl('motor', .185, .46, (-.86, 0, H), 'graphite', r, 'x', .01)
    for i in range(40):
        t = 2*math.pi*i/40; box('fin', (.42, .006, .036), (-.86, .2*math.cos(t), H + .2*math.sin(t)), 'graphite', r, 0, (t - math.pi/2, 0, 0))
    for a in (-1.11, -.61): cyl('bell', .222, .05, (a, 0, H), 'steel', r, 'x', .01); bolts(r, (a + (.028 if a > -1 else -.028), 0, H), .195, 12, 'x')
    box('hv box', (.24, .17, .12), (-.9, 0, H + .27), 'graphite', r, .01); box('hv lid', (.2, .13, .012), (-.9, 0, H + .335), 'steel', r)
    for i in range(3):
        k = -.05 + i*.05; cyl('gland', .02, .03, (-1.03, k, H + .27), 'steel', r, 'x')
        tube('phase', [(-1.04, k, H + .27), (-1.24, k*1.6, H + .28), (-1.46, k*2 + .1, .8), (-1.5, k*2 + .3, .3), (-1.4, .9, .05), (-1, 1.7 + k, .04)], .014, 'cable', r)
    box('motor stand', (.4, .34, .16), (-.86, 0, .66), 'graphite', r, .012); box('motor plate', (.56, .6, .03), (-.86, 0, .595), 'steel', r)
    tube('coolant', [(-.72, -.2, H - .06), (-.7, -.42, H - .08), (-.6, -.5, .7), (-.3, -.56, .5), (-.1, -.62, .1)], .016, 'rubber', r)
    # rotating line
    rot = empty('dyno_rotor', (0, 0, H), r)
    cyl('shaft', .03, 1.18, (-.03, 0, 0), 'steel', rot, 'x')
    for c in (-.44, .33):
        for a in (-.07, .07): cyl('hub', .092, .036, (c + a, 0, 0), 'steel', rot, 'x', .004); bolts(rot, (c + a*1.36, 0, 0), .072, 8, 'x', 'brushed', .009, .02)
        for i in range(5): cyl('bellow', .07 if i % 2 else .078, .014, (c - .036 + i*.018, 0, 0), 'brushed', rot, 'x', .002)
        box('key', (.17, .012, .012), (c, 0, .094), 'coral', rot, .002)
    cyl('torque ring', .12, .05, (-.055, 0, 0), 'steel', rot, 'x', .005); cyl('torque mark', .1215, .012, (-.055, 0, 0), 'coral', rot, 'x', 0)
    for i in range(24):
        t = 2*math.pi*i/24; cyl('hole', .007, .056, (-.055, .1*math.cos(t), .1*math.sin(t)), 'dark', rot, 'x', 0, 12)
    box('stator', (.075, .2, .1), (-.055, 0, H - .19), 'dark', r, .008); box('stator stand', (.1, .22, .17), (-.055, 0, .675), 'graphite', r); cyl('stator led', .007, .006, (-.055, -.103, H - .17), 'led', r, 'y', 0, 12)
    tube('sensor line', [(-.055, -.1, H - .2), (-.04, -.3, .72), (.1, -.52, .6), (.2, -.6, .1)], .007, 'rubber', r)
    # load machine
    cyl('load', .265, .62, (.95, 0, H), 'paint', r, 'x', .012)
    for a in (.62, 1.28): cyl('load bell', .285, .05, (a, 0, H), 'graphite', r, 'x', .01)
    bolts(r, (.59, 0, H), .25, 16, 'x'); cyl('nose', .11, .08, (.56, 0, H), 'steel', r, 'x', .01)
    for i in range(9): cyl('band', .268, .012, (.72 + i*.057, 0, H), 'graphite', r, 'x', .001)
    box('load stand', (.6, .44, .14), (.95, 0, .65), 'graphite', r, .012); box('blower', (.34, .3, .26), (1, 0, H + .4), 'graphite', r, .02); cyl('blower in', .1, .03, (1, -.16, H + .4), 'steel', r, 'y', bore=.08)
    # guard frame around the coupling
    for a in (-.56, .47):
        pts = [(a, .27*math.cos(math.pi*i/12), H + .02 + .27*math.sin(math.pi*i/12)) for i in range(13)]
        tube('guard', [(a, .27, .6)] + pts + [(a, -.27, .6)], .008, 'coral', r, 3)
    for i in (2, 5, 7, 10): t = math.pi*i/12; cyl('guard bar', .005, 1.03, (-.045, .27*math.cos(t), H + .02 + .27*math.sin(t)), 'steel', r, 'x', 0, 10)

# ---------------------------------------------------------------- battery and inverter bench
def pack(x, y):
    r = empty('pack', (x, y, 0)); table('pack', 0, 0, 2, .95, .86, r)
    box('tray', (1.18, .5, .02), (-.32, -.1, .872), 'graphite', r); 
    for a in (-1, 1): box('tray side', (1.18, .014, .13), (-.32, -.1 + a*.25, .93), 'graphite', r, .003); box('tray end', (.014, .5, .13), (-.32 + a*.59, -.1, .93), 'graphite', r, .003)
    for i in range(12):
        cx, cy = -.32 + (i % 6 - 2.5)*.185, -.1 + (.115 if i < 6 else -.115)
        m = mat(f'cell{i}', (.2, .205, .215), .75, .36); box(f'pack_cell{i}', (.165, .2, .17), (cx, cy, .968), None, r, .008).data.materials.append(m)
        for a in (-.045, .045): cyl('post', .015, .02, (cx + a, cy, 1.062), 'copper' if a > 0 else 'steel', r)
        cyl('vent', .012, .003, (cx, cy, 1.054), 'dark', r)
        if i % 6 < 5: box('busbar', (.12, .036, .006), (cx + .0925, cy, 1.075), 'copper', r, .002)
        tube('sense', [(cx + .045, cy, 1.08), (cx + .03, cy*.5 - .05, 1.12), (cx, -.1, 1.105)], .003, 'cable', r)
    box('link', (.036, .26, .006), (.1875, -.1, 1.075), 'copper', r); tube('harness', [(-.86, -.1, 1.105), (-.3, -.1, 1.11), (.2, -.1, 1.105), (.4, -.05, 1.0), (.55, 0, .95)], .012, 'rubber', r)
    box('inverter', (.46, .6, .16), (.68, 0, .95), 'graphite', r, .012)
    for i in range(14): box('inv fin', (.42, .012, .05), (.68, -.26 + i*.04, 1.055), 'graphite', r, .002)
    for i in range(3): box('phase bar', (.09, .03, .008), (.94, -.12 + i*.12, .96), 'copper', r, .002); tube('phase out', [(.98, -.12 + i*.12, .96), (1.12, -.12 + i*.12, .94), (1.2, .1 + i*.1, .6), (1.2, .5 + i*.05, .1), (1.1, 1.7, .04)], .013, 'cable', r)
    for i in range(4): cyl('inv led', .005, .005, (.5 + i*.03, -.303, .98), 'led' if i == 0 else 'ledw', r, 'y', 0, 12)
    # climate chamber
    c = empty('chamber', (.1, 1.75, 0), r)
    box('body', (1.7, 1.1, 2.15), (0, 0, 1.12), 'paint', c, .03); box('door', (1.2, .05, 1.75), (-.18, -.565, 1.18), 'graphite', c, .02)
    box('window', (.72, .02, .72), (-.18, -.592, 1.42), 'glow', c, .02); box('window frame', (.8, .012, .8), (-.18, -.588, 1.42), 'dark', c, .02)
    box('handle', (.03, .05, .5), (.36, -.61, 1.2), 'steel', c, .01); box('panel', (.24, .02, .5), (.63, -.555, 1.5), 'dark', c, .01); box('panel led', (.17, .006, .05), (.63, -.567, 1.68), 'ledw', c, 0)

# ---------------------------------------------------------------- hall
def screens(img):
    for i, p in enumerate(img):
        m = bpy.data.materials.new(f'screen{i}'); m.use_nodes = True; n = m.node_tree.nodes; b = n['Principled BSDF']; t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p)
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.5; b.inputs['Base Color'].default_value = (.005, .005, .006, 1); b.inputs['Roughness'].default_value = .2; M[f'screen{i}'] = m

def screen(i, w, h, loc, parent=None, tilt=0):
    box('bezel', (w + .03, .03, h + .03), (loc[0], loc[1] + .02, loc[2]), 'dark', parent, .006, (tilt, 0, 0))
    o = meshobj([(-w/2, 0, -h/2), (w/2, 0, -h/2), (w/2, 0, h/2), (-w/2, 0, h/2)], [(0, 1, 2, 3)]); o.location = (loc[0], loc[1] + .002, loc[2]); o.rotation_euler = (tilt, 0, 0)
    uv = o.data.uv_layers.new(); [setattr(uv.data[k], 'uv', c) for k, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    finish(o, 'screen', f'screen{i}', parent, 0, False)

def rack(x, y, i):
    r = empty(f'rack{i}', (x, y, 0)); box('frame', (.62, .8, 2.1), (0, 0, 1.08), 'dark', r, .008); z = .2
    while z < 2:
        h = random.choice((.09, .09, .135, .18, .27))
        if z + h > 2.06: break
        k = random.random(); box('unit', (.55, .03, h - .008), (0, -.405, z + h/2), 'graphite' if k < .75 else 'brushed', r, .003)
        if k < .45:
            for j in range(9): box('grille', (.004, .004, h*.55), (-.2 + j*.02, -.421, z + h/2), 'dark', r, 0)
        for j in range(random.randint(1, 5)): box('rled', (.01, .004, .005), (.24 - j*.022, -.422, z + h - .025), random.choice(('led', 'ledw', 'ledw')), r, 0)
        if k > .55:
            for j in range(random.randint(3, 6)): cyl('port', .011, .012, (-.05 + j*.045, -.424, z + h*.4), 'steel', r, 'y', .001, 14)
        z += h

def hall():
    o = box('floor', (30, 20, .1), (0, 2, -.05), 'floor', None, 0); box('wall', (30, .2, 7), (0, 5.4, 3.5), 'wall', None, 0)
    for i in range(16): box('panel', (1.82, .06, 6.6), (-14 + i*1.87, 5.28, 3.4), 'wall', None, .012)
    for a in (-1, 1): box('side', (.2, 20, 7), (a*13, 2, 3.5), 'wall', None, 0)
    for i in range(7):
        x = -12 + i*4; box('beam web', (.03, 14, .3), (x, 1, 5.2), 'graphite', None, 0)
        for z in (5.06, 5.34): box('beam', (.2, 14, .03), (x, 1, z), 'graphite', None, 0)
    for j, y in enumerate((-2.4, .1, 2.6)):
        for i in range(6): box(f'lamp{j}_{i}', (3, .07, .03), (-9.5 + i*3.8, y, 4.3), 'lamp', None, 0); box('lamp body', (3.06, .13, .07), (-9.5 + i*3.8, y, 4.355), 'dark', None, 0)
    # overhead tray and drops: every station to the racks
    for y in (3.05, 3.45): box('tray rail', (20, .025, .09), (0, y, 3.1), 'brushed', None, 0)
    for i in range(80): box('rung', (.03, .4, .02), (-9.9 + i*.25, 3.25, 3.07), 'brushed', None, 0)
    for k in range(5): tube('tray cable', [(-9.8, 3.12 + k*.06, 3.11), (0, 3.12 + k*.065, 3.11), (9.8, 3.12 + k*.06, 3.11)], .016, 'rubber')
    for n, (x, y) in S.items():
        for a in (-.12, .12): box('drop rail', (.02, .03, 1.55), (x + a, 3.0, 2.3), 'brushed', None, 0)
        tube('data_' + n, data_path(n), .011, 'data', None, 14)
        q = tube('pulse_' + n, data_path(n), .016, 'pulse', None, 14); q.data.bevel_factor_mapping_start = q.data.bevel_factor_mapping_end = 'SPLINE'
        w, d = (1.75, 1.35)
        for a in (-1, 1): box('line', (2*w + .05, .05, .002), (x, y + a*d - .1, .002), 'mark', None, 0); box('line', (.05, 2*d, .002), (x + a*w, y - .1, .002), 'mark', None, 0)
    for i, (n, l) in enumerate((('robot', 'MACHINE HEALTH'), ('ai', 'AI BEHAVIOUR'), ('dyno', 'POWERTRAIN'), ('pack', 'BATTERY AND INVERTER'))):
        x, y = S[n]; text(f'0{i+1}', (x - 1.68, y - 1.95, .003), .42, 'mark'); text(l, (x - 1.05, y - 1.72, .003), .13, 'mark', font='GeistMono-VariableFont_wght.ttf')
    for i in range(9): rack(-3 + i*.66, 4.75, i)
    # wall display and operator desk
    box('desk', (3, .7, .04), (0, -3.6, .76), 'graphite'); [box('desk leg', (.05, .6, .74), (a, -3.6, .37), 'dark') for a in (-1.4, 1.4)]
    d = empty('desk_screens', (0, -3.5, 0))
    for i in range(3): screen(i, .86, .48, (-.92 + i*.92, 0, 1.12), d)

def data_path(n):
    x, y = S[n]; g = .05
    end = {'robot': (x - .64, y + .06, .17), 'ai': (x - .64, y + .06, .17), 'dyno': (x + .2, y - .56, .5), 'pack': (x + .55, y + .35, .95)}[n]
    mid = [(x, 2.9, 3.0), (x, 2.86, 1.6), (x, 2.7, .3), (x, 2.3, .05)]
    return [(0, 4.4, 2.25), (0, 3.5, 3.05), (x*.12, 3.02, 3.2), (x*.9, 3.02, 3.2)] + mid + [((x + end[0])/2, 1.6, .05), end]

def build(img):
    bpy.ops.wm.read_factory_settings(use_empty=True); materials(); screens(img); hall()
    robot('robot', S['robot'][0] - .35, S['robot'][1]); robot('ai', S['ai'][0] - .35, S['ai'][1], True)
    for k in ('robot', 'ai'):
        t = empty(k + '_bench', (S[k][0] + .42, S[k][1], 0)); table(k, 0, 0, .78, 1.3, .3, t)
    b = bpy.data.objects['robot_bench']
    for yy in (-.42, .46): box('nest', (.2, .2, .012), (-.05, yy, .306), 'graphite', b); box('nest key', (.21, .02, .02), (-.05, yy + .1, .312), 'coral', b, .002)
    p = empty('robot_part'); cyl('part', .036, .075, (0, 0, 0), 'steel', p, 'x', .004); cyl('part b', .026, .11, (0, 0, 0), 'brushed', p, 'x', .003)
    for i, (kind, m) in enumerate((('part', 'steel'), ('b', 'paint'), ('b', 'graphite'), ('c', 'brushed'), ('b', 'brushed'), ('c', 'graphite'))):
        q = empty(f'ai_obj{i}')
        if i == 0: box('target', (.12, .045, .07), (0, 0, 0), 'coral', q, .006)
        elif kind == 'b': box('clutter', (.09 + .02*i, .07, .06 + .01*i), (0, 0, 0), m, q, .006)
        else: cyl('clutter', .035 + .004*i, .1, (0, 0, .015), m, q)
    dyno(*S['dyno']); pack(*S['pack']); lights()

def area(name, loc, aim, size, power, col=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = power; l.color = col
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def lights():
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; b = w.node_tree.nodes.get('Background') if w.node_tree else None
    if b: b.inputs[0].default_value = (.035, .04, .05, 1); b.inputs[1].default_value = .8
    for n, (x, y) in S.items():
        area('key ' + n, (x - 1.6, y - 1.9, 3.6), (x, y, .8), (2.2, .5), 130, (1, .97, .93))
        area('rim ' + n, (x + 1.5, y + 2.1, 3), (x, y, .9), (1.8, .25), 150, (.8, .89, 1))
    for i in range(5): area('wash', (-10 + i*5, 4.3, 4.9), (-10 + i*5, 5.4, 1.2), (4.2, .2), 34, (.86, .92, 1))
    area('fill', (0, -7, 4.6), (0, 0, .5), (14, 1.5), 95, (.9, .94, 1))

def pose_arm(key, p):
    o = bpy.data.objects
    o[key+'_J1'].rotation_euler.z = p[0]; o[key+'_J2'].rotation_euler.y = p[1]; o[key+'_J3'].rotation_euler.y = p[2]
    o[key+'_J4'].rotation_euler.x = p[3]; o[key+'_J5'].rotation_euler.y = p[4]; o[key+'_J6'].rotation_euler.z = p[5]
    o[key+'_FL'].location.y = -.066 + .018*p[6]; o[key+'_FR'].location.y = .066 - .018*p[6]
