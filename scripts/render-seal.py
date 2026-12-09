"""Renders the vault seal in Blender (Cycles, CPU) with a studio HDRI.
Usage: blender -b -P scripts/render-seal.py -- <variant> <size> <out.png> [samples]
variants: matte | glossy | aged
Geometry is real: struck disc, raised ring, domed sun, Nile waves clipped inside
the ring by a boolean so nothing pokes past the rim."""
import bpy, math, sys

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
VARIANT = argv[0] if argv else 'matte'
SIZE = int(argv[1]) if len(argv) > 1 else 1024
OUT = argv[2] if len(argv) > 2 else '/tmp/seal.png'
SAMPLES = int(argv[3]) if len(argv) > 3 else 72
HDRI = '/tmp/nf/art/hdri/studio2.hdr'

# base colour in linear: dark gold, not brass paint
GOLD = (0.45, 0.29, 0.06, 1.0)
WAVE_GOLD = {'matte': GOLD, 'glossy': GOLD, 'aged': (0.16, 0.10, 0.03, 1.0), 'final': (0.16, 0.10, 0.03, 1.0), 'icon': (0.09, 0.055, 0.015, 1.0)}[VARIANT]
BASE = {'matte': GOLD, 'glossy': GOLD, 'aged': (0.24, 0.15, 0.04, 1.0), 'final': GOLD, 'icon': GOLD}[VARIANT]
FACE_ROUGH = {'matte': (0.18, 0.24), 'glossy': (0.08, 0.11), 'aged': (0.16, 0.26), 'final': (0.19, 0.232), 'icon': (0.19, 0.232)}[VARIANT]
GROOVE_ROUGH = {'matte': 0.42, 'glossy': 0.30, 'aged': 0.58, 'final': 0.58, 'icon': 0.68}[VARIANT]

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
coll = scene.collection

def metal(name, base, lo, hi):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = base
    b.inputs['Metallic'].default_value = 1.0
    # grain lives in the roughness map only
    tex = nt.nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value = 70.0; tex.inputs['Detail'].default_value = 8.0
    tex.inputs['Roughness'].default_value = 0.55
    rng = nt.nodes.new('ShaderNodeMapRange')
    rng.inputs['From Min'].default_value = 0.30; rng.inputs['From Max'].default_value = 0.70
    rng.inputs['To Min'].default_value = lo; rng.inputs['To Max'].default_value = hi
    nt.links.new(tex.outputs['Fac'], rng.inputs['Value'])
    nt.links.new(rng.outputs['Result'], b.inputs['Roughness'])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.02
    bump.inputs['Distance'].default_value = 0.002
    nt.links.new(tex.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m

def bevel(obj, width=0.008, segs=3):
    m = obj.modifiers.new('bev', 'BEVEL')
    m.width = width; m.segments = segs; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(40)
    return obj

FACE = metal('SealFace', BASE, FACE_ROUGH[0], FACE_ROUGH[1])
WAVEM = metal('SealWave', WAVE_GOLD, GROOVE_ROUGH, GROOVE_ROUGH + 0.04)

# disc with a struck edge
bpy.ops.mesh.primitive_cylinder_add(vertices=192, radius=1.0, depth=0.10, location=(0, 0, 0))
disc = bpy.context.object; bevel(disc, 0.022, 4); disc.data.materials.append(FACE)

# raised ring just inside the edge
bpy.ops.mesh.primitive_torus_add(major_radius=0.885, minor_radius=0.028, major_segments=192,
                                 minor_segments=24, location=(0, 0, 0.045))
ring = bpy.context.object; ring.data.materials.append(FACE)

# sun: a domed boss with a soft bevel, solid
bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=0.200, location=(0, 0.245, 0.048))
sun = bpy.context.object; sun.scale = (1.0, 1.0, 0.72)
bpy.ops.object.shade_smooth(); sun.data.materials.append(FACE)
bpy.ops.mesh.primitive_torus_add(major_radius=0.196, minor_radius=0.014, major_segments=128,
                                 minor_segments=20, location=(0, 0.245, 0.050))
collar = bpy.context.object
collar.data.materials.append(FACE)

# cutter: waves are clipped to a circle inside the ring, so nothing crosses the rim
bpy.ops.mesh.primitive_cylinder_add(vertices=192, radius=0.842, depth=0.40, location=(0, 0, 0.05))
cutter = bpy.context.object; cutter.hide_render = True

def wave(y0, amp, thick, z):
    cu = bpy.data.curves.new('wave', 'CURVE'); cu.dimensions = '3D'; cu.fill_mode = 'FULL'
    pts = []
    N = 400
    for i in range(N):
        x = -1.1 + 2.2 * i / (N - 1)
        y = y0 + amp * math.sin(x * 3.2)
        if x * x + y * y <= 0.828 ** 2:
            pts.append((x, y))
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts):
        sp.points[i].co = (x, y, z, 1)
    cu.bevel_depth = thick; cu.bevel_resolution = 6
    tcu = bpy.data.curves.new('taper', 'CURVE'); tcu.dimensions = '2D'
    tsp = tcu.splines.new('POLY'); M = 60; tsp.points.add(M - 1)
    for i in range(M):
        t = i / (M - 1)
        tsp.points[i].co = (t, math.sin(math.pi * t) ** 0.40, 0, 1)
    tob = bpy.data.objects.new('taper', tcu); coll.objects.link(tob)
    cu.taper_object = tob
    ob = bpy.data.objects.new('wave', cu); coll.objects.link(ob)
    ob.data.materials.append(WAVEM)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
    bpy.ops.object.convert(target='MESH')
    ob = bpy.context.object
    mod = ob.modifiers.new('clip', 'BOOLEAN'); mod.operation = 'INTERSECT'; mod.object = cutter
    bpy.ops.object.modifier_apply(modifier='clip')
    return ob

wave(-0.17, 0.085, 0.040, 0.055)
wave(-0.40, 0.070, 0.032, 0.048)

# studio HDRI gives the metal something to reflect
world = bpy.data.worlds.new('W'); scene.world = world; world.use_nodes = True
wn = world.node_tree
env = wn.nodes.new('ShaderNodeTexEnvironment')
try:
    env.image = bpy.data.images.load(HDRI)
except Exception as e:
    print('HDRI missing:', e)
wn.links.new(env.outputs['Color'], wn.nodes['Background'].inputs['Color'])
wn.nodes['Background'].inputs['Strength'].default_value = 1.45

def area(name, loc, rot, power, size, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = power; d.size = size; d.color = color
    o = bpy.data.objects.new(name, d); o.location = loc; o.rotation_euler = rot
    coll.objects.link(o)

# narrow directional key for a long highlight along the rim, plus a faint fill
key = bpy.data.lights.new('key', 'SUN'); key.energy = 3.2; key.angle = math.radians(1.6)
ko = bpy.data.objects.new('key', key); ko.rotation_euler = (math.radians(52), 0, math.radians(-38))
coll.objects.link(ko)
area('fill', (2.6, -1.8, 0.9), (math.radians(78), 0, math.radians(56)), 16, 2.2, (0.92, 0.95, 1.0))
area('top', (-0.7, -1.0, 2.2), (math.radians(24), 0, math.radians(-18)), 26, 3.0, (1.0, 0.96, 0.88))
area('rim', (1.6, 2.2, -0.7), (math.radians(-108), 0, math.radians(36)), 120, 2.2, (1.0, 0.90, 0.72))

cam_data = bpy.data.cameras.new('cam'); cam_data.lens = 107
cam = bpy.data.objects.new('cam', cam_data)
cam.location = (0, -1.50, 7.45); cam.rotation_euler = (math.radians(11.4), 0, 0)
coll.objects.link(cam); scene.camera = cam

scene.render.engine = 'CYCLES'; scene.cycles.device = 'CPU'
scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = SIZE; scene.render.resolution_y = SIZE
scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('rendered', VARIANT, OUT)
