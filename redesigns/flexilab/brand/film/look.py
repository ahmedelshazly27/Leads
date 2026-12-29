import sys, json, math, time; sys.path.insert(0, '/home/user/Leads/redesigns/flexilab/brand/film')
import bpy, hall, screens
from mathutils import Vector
S = '/tmp/claude-0/s/969164305617/scratchpad'; sim = json.load(open(S + '/sim.json')); t0 = time.time()
hall.build(screens.make(sim, S)); print('build', time.time() - t0, len(bpy.data.objects))
hall.pose_arm('robot', sim['pose'][130]); hall.pose_arm('ai', sim['reach'][3])
for i, (x, y, r) in enumerate(((.05, -.1, .4), (.2, .3, .9), (-.15, .4, .2), (.2, -.35, 0), (-.2, -.4, 1.2), (.1, .1, 0))): o = bpy.data.objects[f'ai_obj{i}']; o.location = (hall.S['ai'][0] + .42 + x, y, .34); o.rotation_euler.z = r
s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = 16; c.use_denoising = True; c.max_bounces = 5; c.use_adaptive_sampling = True
s.render.resolution_x, s.render.resolution_y = 960, 402; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.use_persistent_data = True
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera = cam
V = {'wide': ((0, -9.8, 3.3), (0, 1, 1), 25), 'robot': ((-7.6, -2.6, 1.5), (-6.2, 0, .8), 35), 'ai': ((-.6, -2, 1.2), (-2, 0, .55), 40), 'dyno': ((.6, -2.2, 1.6), (2.1, 0, .9), 35), 'pack': ((5.2, -1.7, 1.75), (6.3, .1, .95), 35)}
for k in (sys.argv[1:] or V):
    p, a, l = V[k]; cam.location = p; cam.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = l
    s.render.filepath = f'{S}/lk-{k}.png'; t = time.time(); bpy.ops.render.render(write_still=True); print(k, round(time.time() - t, 1))
bpy.ops.wm.save_as_mainfile(filepath=S + '/hall.blend')
