"""Animates and renders the film. python3 film.py <outdir> <width> <samples> <step> [shots...]"""
import sys, json, math, os, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, hall, screens
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
out, W, SPP, STEP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); only = sys.argv[5:]
TMP = '/tmp/claude-0/s/969164305617/scratchpad'; sim = json.load(open(TMP + '/sim.json')); R = sim['RATE']; os.makedirs(out, exist_ok=True)
FPS = 24; H = int(round(W * 804 / 1920 / 2)) * 2
# name, frames, sim start, sim seconds per film second, camera from/to, aim from/to, lens, fstop, ease
SHOTS = [
 ('A', 36, 8.0, 1, (1.35,-.62,1.13), (2.45,-.68,1.06), (1.72,.1,.95), (2.4,.1,.95), 50, 2.8, 'lin'),
 ('B', 24, 4.6, 1.6, (-5.2,-1.2,1.95), (-6.7,-1.9,1.55), '@robot_J3', '@robot_J3', 42, 2.8, 'out'),
 ('C', 18, 6.0, 1, (5.35,-.66,1.3), (6.45,-.62,1.22), (5.66,-.15,1.05), (6.3,-.12,1.05), 58, 2.4, 'lin'),
 ('D', 18, 0, 1, (-1.12,-.78,.6), (-1.32,-.6,.47), (-1.71,-.05,.39), (-1.71,-.05,.38), 55, 2.4, 'out'),
 ('E', 24, 1.0, 1.5, (-8.6,-7.2,4.1), (-4.6,-5.4,2.7), (0,1,1.2), (.3,1,1), 24, 11, 'out'),
 ('F', 48, 12.2, 1, (4.3,-2.2,2.1), (1.05,-2.0,1.4), (2.3,.1,.95), (2.1,.1,.93), 34, 5.6, 'out'),
 ('G', 24, 14.4, 1, (1.5,-.75,1.75), (2.1,-.42,1.42), (2.145,.1,.95), (2.145,.1,.95), 45, 3.2, 'out'),
 ('H', 48, 8.1, 1.7, (-3.9,-2.1,1.7), (-5.2,-2.5,1.2), (-6.2,0,.82), (-6.15,0,.8), 38, 5.6, 'out'),
 ('I', 36, 14.9, 2.2, '+.75,-1.5,.4', '+.22,-.55,.08', '@robot_J3', '@robot_J3', 40, 3.2, 'io'),
 ('J', 48, 0, 1, (-.5,-1.2,1.6), (-.85,-1.75,1.15), (-1.75,0,.5), (-1.85,0,.5), 34, 6, 'out'),
 ('K', 24, 0, 1, 'pov', 'pov', None, None, 17, 16, 'lin'),
 ('L', 48, 0.2, 8.5, (7.7,-1.5,2.0), (5.5,-1.0,1.42), (6.2,-.05,1.0), (5.98,-.12,1.02), 38, 5.6, 'out'),
 ('M', 48, 16, 1, (3.4,-.6,1.4), (.5,1.0,2.6), (2.2,2.8,1.9), (0,4.4,1.75), 23, 11, 'io'),
 ('N', 60, 16.6, 1.5, (0,-1.9,1.75), (0,-8.2,3.0), (0,2.5,1.5), (0,1,1.15), 25, 11, 'out'),
]
EASE = {'lin': lambda u: u, 'out': lambda u: 1 - (1-u)**3 * .92 - .08*(1-u), 'io': lambda u: u*u*(3 - 2*u)}
A = hall.ARM
def solve(x, y, z, roll=0, grip=0):  # same maths as solveArm in twin-sim.ts
    r = math.hypot(x, y); h = z + A['tool'] - A['base']; d = min(math.hypot(r, h), A['upper'] + A['fore'] - .001)
    a = math.acos((A['upper']**2 + d*d - A['fore']**2)/(2*A['upper']*d)); b = math.acos((A['upper']**2 + A['fore']**2 - d*d)/(2*A['upper']*A['fore']))
    s = math.pi/2 - (math.atan2(h, r) + a); e = math.pi/2 - b; return [math.atan2(y, x), s, e, 0, -(s + e), roll, grip]
mix = lambda a, b, u: [p + (q-p)*u for p, q in zip(a, b)]
def at(arr, t):
    f = max(0, min(len(arr) - 1.001, t*R)); i = int(f); a, b = arr[i], arr[i+1]
    return mix(a, b, f - i) if isinstance(a, list) else a + (b-a)*(f-i)

hall.build(screens.make(sim, TMP)); O = bpy.data.objects; sc = bpy.context.scene
cam = O.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_start = .02; cam.data.dof.use_dof = True
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = W, H; r.fps = FPS; r.use_motion_blur = SPP > 6; r.motion_blur_shutter = .5; r.use_persistent_data = True
r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96
r.motion_blur_position = 'START'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.max_bounces = 4; c.glossy_bounces = 3; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 4
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -.1
JOINTS = [(f'_J{i+1}', 'rotation_euler', a) for i, a in enumerate((2, 1, 1, 0, 1, 2))] + [('_FL', 'location', 1), ('_FR', 'location', 1)]
moving = [O[k + j] for k in ('robot', 'ai') for j, _, _ in JOINTS] + [O['dyno_rotor'], O['robot_part'], cam] + [O[f'ai_obj{i}'] for i in range(6)]
AI = (hall.S['ai'][0] - .35, 0); RB = (hall.S['robot'][0] - .35, 0)
random.seed(11); layout = [[(random.uniform(-.24, .26), random.uniform(-.5, .5), random.uniform(0, 3)) for _ in range(6)] for _ in range(12)]

def ai_state(name, f, n):
    """arm pose, hop index, target position relative to the robot"""
    if name == 'D': return solve(.74, -.05, .345, 0, 1.75*min(1, max(0, (f - 5)/5))), 0, (.74, -.05, 0)
    if name == 'K':
        u = f/(n-1); u = u*u*(3-2*u); return solve(.74 - .12*(1-u) + .0, .06 + .3*(1-u), .78 - .3*u, .5*(1-u)), 2, (.78, .04, .5)
    hop = f // 6 if name == 'J' else 1
    def pose(h): s = sim['scenarios'][h*3 % 80]; return (.74 + s['x']*.12, s['y']*.3, s['turn'] - 1.5)
    x, y, t = pose(hop); q = pose(hop - 1); u = min(1, (f % 6)/4) if name == 'J' else 1; u = 1 - (1-u)**2
    return mix(solve(q[0], q[1], .52, q[2]), solve(x, y, .43, t), u), hop, (x, y, t)

def bake(shot):
    name, n, t0, sp, c0, c1, a0, a1, lens, fstop, ease = shot
    for o in moving + [cam.data] + [O['pulse_' + k].data for k in hall.S] + [m.node_tree for m in bpy.data.materials if m.name.startswith('cell')]: o.animation_data_clear()
    cam.data.lens = lens; cam.data.dof.aperture_fstop = fstop; rnd = random.Random(name)
    ph = [rnd.uniform(0, 6) for _ in range(6)]; info = []
    for f in range(0, n + 1):
        t = t0 + f/FPS*sp
        for key, p in (('robot', at(sim['pose'], t)), ('ai', ai_state(name, f, n)[0])):
            hall.pose_arm(key, p)
            for j, path, ax in JOINTS: O[key + j].keyframe_insert(path, index=ax, frame=f)
        O['dyno_rotor'].rotation_euler.x = at(sim['dyno']['angle'], t)/38; O['dyno_rotor'].keyframe_insert('rotation_euler', index=0, frame=f)  # slowed for the eye
        # part carried by robot 1
        u = t % 4; part = O['robot_part']; bpy.context.view_layer.update()
        if .75 <= u <= 2.95: m = O['robot_J6'].matrix_world; part.location = m @ Vector((0, 0, -.213)); part.rotation_euler = m.to_euler()
        else: part.location = (RB[0] + .72, -.42 if u < .75 else .46, .367); part.rotation_euler = (0, 0, 0)
        part.keyframe_insert('location', frame=f); part.keyframe_insert('rotation_euler', frame=f)
        # AI bench
        hop, tgt = ai_state(name, f, n)[1:]
        for i in range(6):
            o = O[f'ai_obj{i}']
            if i == 0: o.location = (AI[0] + tgt[0], tgt[1], .336); o.rotation_euler = (0, 0, tgt[2])
            else:
                x, y, a = layout[hop % 12][i]
                if math.hypot(x + .77 - tgt[0], y - tgt[1]) < .16: y = tgt[1] + (.2 if y >= tgt[1] else -.2)
                o.location = (AI[0] + .77 + x, max(-.56, min(.56, y)), .337); o.rotation_euler = (0, 0, a)
            o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
        # cells glow with their simulated temperature
        for i in range(12):
            b = bpy.data.materials[f'cell{i}'].node_tree.nodes['Principled BSDF']; h = max(0, min(1, (at(sim['pack']['temp'], t)[i] - 37)/9))
            b.inputs['Emission Color'].default_value = (1, .13 + .1*h, .03, 1); b.inputs['Emission Strength'].default_value = 1.7*h**1.8
            b.inputs['Emission Strength'].keyframe_insert('default_value', frame=f)
        for i, k in enumerate(hall.S):
            d = O['pulse_' + k].data; s = 1.12 - ((f/FPS*1.1 + i*.27) % 1.24)
            d.bevel_factor_start = max(0, min(1, s - .07)); d.bevel_factor_end = max(0, min(1, s)); d.keyframe_insert('bevel_factor_start', frame=f); d.keyframe_insert('bevel_factor_end', frame=f)
        # camera
        e = EASE[ease](f/n); bpy.context.view_layer.update()
        if c0 == 'pov':
            m = O['ai_J6'].matrix_world; cam.matrix_world = m @ __import__('mathutils').Matrix.Translation((.1, 0, -.096)) @ __import__('mathutils').Matrix.Rotation(math.pi/2, 4, 'Z'); fd = .4
        else:
            pt = lambda q: O[q[1:]].matrix_world.translation if isinstance(q, str) and q[0] == '@' else Vector(q)
            aim = pt(a0).lerp(pt(a1), e)
            loc = aim + Vector([float(v) for v in c0[1:].split(',')]).lerp(Vector([float(v) for v in c1[1:].split(',')]), e) if isinstance(c0, str) else Vector(c0).lerp(Vector(c1), e)
            s = .004 * (loc - aim).length; loc = loc + Vector([s*math.sin(f*.31 + ph[i]) + .5*s*math.sin(f*.83 + ph[i+3]) for i in range(3)])
            cam.location = loc; cam.rotation_mode = 'XYZ'; prev = cam.rotation_euler.copy(); cam.rotation_euler = (aim - loc).to_track_quat('-Z', 'Y').to_euler('XYZ', prev); fd = (aim - loc).length
        cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f); cam.data.dof.focus_distance = fd; cam.data.dof.keyframe_insert('focus_distance', frame=f)
        # points the overlay labels follow
        bpy.context.view_layer.update()
        P = {'j3': O['robot_J3'].matrix_world @ Vector((.05, -.13, .035)), 'ring': Vector((2.145, .1 - .1, 1.03)), 'motor': Vector((1.34, -.02, 1.16)), 'load': Vector((3.15, -.12, 1.22)), 'cell': Vector((5.803, -.215, 1.055)), 'cell0': Vector((6.543, .015, 1.055)), 'inv': Vector((7.08, -.2, 1.08)), 'tool': O['ai_J6'].matrix_world @ Vector((0, 0, -.19)), 'rack': Vector((0, 4.35, 2.1))}
        P |= {f'obj{i}': O[f'ai_obj{i}'].matrix_world.translation.copy() for i in range(6)} | {'s_' + k: Vector((v[0], v[1], 1.9)) for k, v in hall.S.items()}
        info.append({'t': t, 'hop': hop, 'p': {k: [round(v, 5) for v in world_to_camera_view(sc, cam, q)] for k, q in P.items()}})
    for o in [O[f'ai_obj{i}'] for i in range(6)]:
        for fc in fcurves(o): 
            for k in fc.keyframe_points: k.interpolation = 'CONSTANT'
    return info
def fcurves(o):
    a = o.animation_data.action
    for l in a.layers:
        for st in l.strips:
            for bag in st.channelbags: yield from bag.fcurves

for s in SHOTS:
    if only and s[0] not in only: continue
    info = bake(s); json.dump(info, open(f'{out}/{s[0]}.json', 'w'))
    for f in (range(0, s[1], STEP) if STEP < 900 else (s[1]//4, s[1] - 2)):
        p = f'{out}/{s[0]}{f:03d}.jpg'
        if os.path.exists(p): continue
        sc.frame_set(f); r.filepath = p; bpy.ops.render.render(write_still=True)
    print('shot', s[0], 'done', flush=True)
