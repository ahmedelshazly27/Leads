"""Exports the hall as a compact GLB for the browser: still parts joined by material, moving parts kept."""
import sys, json, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, hall, screens
T = '/tmp/claude-0/s/969164305617/scratchpad'; sim = json.load(open(T + '/sim.json')); os.makedirs(T + '/web', exist_ok=True)
seg = hall.cyl.__defaults__; hall.cyl.__defaults__ = tuple(28 if v == 48 else v for v in seg)
hall.build(screens.make(sim, T + '/web')); O = bpy.data.objects
for o in list(O):
    if o.type == 'LIGHT' or o.name.startswith(('pulse_', 'bolt')) and o.type == 'LIGHT': O.remove(o)
for o in list(O):
    if o.name.startswith('pulse_'): O.remove(o)
for o in O:
    for m in o.modifiers: m.segments = 1
    if o.type == 'CURVE': o.data.bevel_resolution = 1; o.data.resolution_u = min(o.data.resolution_u, 6)
import re
MOVE = re.compile(r'^(robot|ai)_(J\d|F[LR])$|^dyno_rotor$|^robot_part$|^ai_obj\d$'); bpy.context.view_layer.update()
def owner(o):
    while o and not MOVE.match(o.name): o = o.parent
    return o
dg = bpy.context.evaluated_depsgraph_get(); groups = {}
for o in list(O):
    if o.type not in ('MESH', 'CURVE', 'FONT'): continue
    k = owner(o); keep = o.name if o.name.startswith('pack_cell') else ''; m = o.data.materials[0].name
    groups.setdefault((k.name if k else '', m, keep), []).append(o)
made = []
for (k, m, keep), obs in groups.items():
    inv = O[k].matrix_world.inverted() if k else None; V = []; Fc = []; Sm = []; uvs = []
    for o in obs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); M = (inv @ o.matrix_world) if inv else o.matrix_world.copy(); b = len(V)
        flip = M.determinant() < 0; V += [tuple(M @ v.co) for v in me.vertices]; Fc += [tuple(b + i for i in p.vertices) for p in me.polygons]
        if m.startswith('screen'): uvs += [tuple(d.uv) for d in me.uv_layers[0].data]
    me = bpy.data.meshes.new('w'); me.from_pydata(V, [], Fc); me.materials.append(bpy.data.materials[m]); 
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=.56)
    if uvs: u = me.uv_layers.new(); [setattr(u.data[i], 'uv', c) for i, c in enumerate(uvs)]
    w = O.new(keep or f'm_{k}_{m}', me); made.append((w, k))
for (k, m, keep), obs in groups.items():
    for o in obs: O.remove(o)
for w, k in made:
    bpy.context.scene.collection.objects.link(w)
    if k: w.parent = O[k]
for w, k in made:
    n = w.data.name
for (key, obs), (w, k) in zip(groups.items(), made):
    if key[2]: w.name = key[2]
json.dump({k: [[round(c, 3) for c in p] for p in hall.data_path(k)] for k in hall.S}, open(T + '/web/paths.json', 'w'))
bpy.ops.export_scene.gltf(filepath=T + '/web/hall.glb', export_format='GLB', export_yup=True, export_animations=False, export_apply=False)
print('objects', len(O), 'tris', sum(len(w.data.loop_triangles) or len(w.data.polygons) for w, _ in made), os.path.getsize(T + '/web/hall.glb')//1024, 'KB')
