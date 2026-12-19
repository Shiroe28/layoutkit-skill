"""Render the floating page assembly. Run blender -b -P layout.py -- PATH/TO/form"""
import math
import random
from mathutils import Vector
import os
import sys
import bpy

out = os.path.abspath(sys.argv[sys.argv.index("--") + 1])
os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
for backend in ("OPTIX", "CUDA", "HIP", "METAL"):
    try:
        prefs.compute_device_type = backend
        prefs.refresh_devices()
        if any(d.type == backend for d in prefs.devices):
            for device in prefs.devices:
                device.use = device.type == backend
            scene.cycles.device = "GPU"
            break
    except TypeError:
        continue
scene.cycles.samples = 4
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = True
if prefs.compute_device_type == "OPTIX":
    scene.cycles.denoiser = "OPTIX"
scene.render.use_persistent_data = True
scene.render.film_transparent = True
scene.render.resolution_x = 1536
scene.render.resolution_y = 864
scene.render.fps = 24
scene.view_settings.view_transform = "Standard"
scene.world = bpy.data.worlds.new("Ambient")
scene.world.color = (.38, .36, .32)
bpy.ops.object.camera_add(location=(0, 0, 14))
scene.camera = bpy.context.object
scene.camera.data.lens = 33
for x, y, power, size in [(-4, 5, 780, 5), (6, -2, 310, 3), (3, 6, 230, 2)]:
    bpy.ops.object.light_add(type="AREA", location=(x, y, 7))
    lamp = bpy.context.object
    lamp.data.energy = power
    lamp.data.size = size
    lamp.rotation_euler = (-lamp.location).to_track_quat("-Z", "Y").to_euler()


def paint(name, rgb):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Roughness"].default_value = .27
    return mat


paper = paint("Porcelain", (.81, .77, .67))
ink = paint("Ink", (.023, .022, .019))
rust = paint("Vermilion", (.90, .082, .012))
sand = paint("Clay", (.48, .39, .28))
bpy.ops.object.empty_add()
rig = bpy.context.object
parts = []


def part(name, mat, xyz, lift, delay):
    obj = bpy.context.object
    obj.name = name
    obj.parent = rig
    obj.data.materials.append(mat)
    parts.append((obj, xyz, lift, delay))
    return obj


def slab(name, mat, xyz, dims, lift, delay, bevel=.055):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj = part(name, mat, xyz, lift, delay)
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    edge = obj.modifiers.new("Edge", "BEVEL")
    edge.width, edge.segments, edge.harden_normals = bevel, 6, True
    obj.modifiers.new("Normals", "WEIGHTED_NORMAL")


slab("Page", paper, (0, 0, -.25), (6.8, 5.3, .45), -1.8, 0, .16)
slab("Header", ink, (0, 2, .11), (6.25, .76, .27), -.4, 4, .10)
for i, mat in enumerate([rust, sand, paper]):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.105)
    part("Control", mat, (-2.76 + .34*i, 2, .255), .3, 6+i)
    bpy.ops.object.shade_smooth()
for i, width in enumerate([2.7, 2.1, 2.42, 1.8]):
    slab("Line", ink if i < 2 else sand, (-3+width/2, .94-i*.54, .07),
         (width, .32 if i < 2 else .135, .18), .6+i*.32, 8+i*3)
slab("Action", rust, (-2.08, -1.67, .15), (1.84, .68, .35), 2, 18, .13)
slab("Image", sand, (1.58, -.49, .12), (3.06, 3.7, .3), 1, 10, .125)
bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=.365, major_segments=96, minor_segments=48)
ring = part("Ring", rust, (1.55, -.7, .99), 2.35, 16)
bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_uv_sphere_add(radius=.615, segments=64, ring_count=48)
part("Ball", paper, (1.18, .22, 1.68), 3.25, 22)
bpy.ops.object.shade_smooth()


def ease(t):
    t = max(0, min(1, t))
    return t*t*(3-2*t)


# Distances are in camera space. Keep the central lens clear for the fly-through.
rng = random.Random(33)
accents = []
alloy = paint("Brushed aluminium", (.64, .65, .69))
alloy.node_tree.nodes.get("Principled BSDF").inputs["Metallic"].default_value = .82
for i in range(48):
    size = rng.uniform(.06, .27)
    if i % 5 == 0:
        bpy.ops.mesh.primitive_torus_add(major_radius=size*1.35, minor_radius=size*.32,
                                        major_segments=48, minor_segments=16)
        bpy.ops.object.shade_smooth()
    elif i % 3:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=size, segments=32, ring_count=16)
        bpy.ops.object.shade_smooth()
    else:
        bpy.ops.mesh.primitive_cube_add(size=1)
        tile = bpy.context.object
        tile.dimensions = (size*3.2, size*1.5, size*.68)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        edge = tile.modifiers.new("Fillet", "BEVEL")
        edge.width, edge.segments = size*.22, 4
    accent = bpy.context.object
    accent.data.materials.append([rust, paper, alloy, rust, ink][i % 5])
    accents.append((accent, i*2.4, rng.uniform(2.4, 7.7), rng.uniform(-1.5, 5.8),
                    rng.randrange(0, 9), rng.uniform(-3, 3)))

# Each browser piece follows its own path after the impact.
paths = [
    (-10, -3, -3), (1, 5, 1), (-3, 2, 4), (-2, 2.6, 3), (-1, 3.1, 2),
    (-6, 2, 2), (-4, .5, 3), (-5, -1, 2), (-4, -2.2, 1), (-2, -3, 3),
    (6, 1, .7), (0, 0, 4), (2.6, -1.85, 4.4)
]
spin = [Vector([rng.uniform(-1, 1) for _ in range(3)]) for _ in paths]
for frame in range(76):
    turn = ease(frame/38)
    burst = ease((frame-31)/21)
    exit_t = ease((frame-51)/21)
    push = ease((frame-47)/28)
    scene.camera.location.z = 14 + 2.4*(1-ease(frame/32)) - 5*push
    rig.location = (3.55-.38*turn, .24, .48*turn)
    rig.rotation_euler = (.43-.19*turn, -.57+.95*turn, -.24+.42*turn)
    matrix = rig.rotation_euler.to_matrix()
    for i, (obj, xyz, lift, delay) in enumerate(parts):
        obj.parent = None
        k = ease((frame-31-delay*.13)/20)
        a = Vector(xyz)
        # Brief anticipation, followed by outward motion with a turning arc.
        a.z += lift*.24*(ease((frame-19)/8)-ease((frame-27)/4))
        start = matrix @ a + rig.location
        target = Vector(paths[i])
        target.x *= 1+exit_t*2
        target.y *= 1+exit_t*2
        arc = math.sin(k*math.pi)
        obj.location = start.lerp(target, k) + Vector((0, spin[i].y*arc, .6*arc))
        obj.rotation_euler = Vector(rig.rotation_euler) + spin[i]*(k+exit_t*1.9)
    ring.location = (ring.location.x, ring.location.y, ring.location.z+5.7*push)
    ring.rotation_euler = (-.2+.64*burst-.44*push,
                           .23+math.pi*2*burst-.23*push, -.35*turn)
    for obj, angle, r, depth, delay, roll in accents:
        t = min(1, max(0, (frame-32-delay)/40))
        obj.hide_render = t == 0
        radius = r*(1-(1-t)**4)*(1+exit_t*1.8)
        theta = angle+.86*t
        obj.location = (3.4*(1-burst)+radius*math.cos(theta),
                        .74*radius*math.sin(theta), depth*burst+2*t)
        obj.rotation_euler = (roll*t*3, theta, roll*t*2)
        obj.scale = (ease(t*6),)*3
    scene.render.filepath = os.path.join(out, f"flight-{frame:03}.png")
    bpy.ops.render.render(write_still=True)
