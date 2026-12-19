"""Render the floating page assembly. Run blender -b -P layout.py -- PATH/TO/form"""
import math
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
scene.render.resolution_x = scene.render.resolution_y = 864
scene.render.fps = 24
scene.view_settings.view_transform = "Standard"
scene.world = bpy.data.worlds.new("Ambient")
scene.world.color = (.38, .36, .32)
bpy.ops.object.camera_add(location=(0, 0, 14))
scene.camera = bpy.context.object
scene.camera.data.type = "ORTHO"
scene.camera.data.ortho_scale = 9.4
for x, y, power, size in [(-4, 5, 670, 5), (5, -2, 210, 3)]:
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
    shader.inputs["Roughness"].default_value = .38
    return mat


paper = paint("Porcelain", (.81, .77, .67))
ink = paint("Ink", (.023, .022, .019))
rust = paint("Vermilion", (.76, .099, .024))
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


for frame in range(96):
    t = ease(frame / 95)
    rig.rotation_euler = (.36+.17*t, -.64+.96*t, -.28+.47*t)
    rig.location = (.1-.3*t, .26-.06*t, 0)
    for obj, (x, y, z), height, delay in parts:
        gap = 1-ease((frame-delay)/50)
        obj.location = (x, y, z + gap*height)
    ring.rotation_euler = (-.35, .15, 1.7*(1-t))
    scene.render.filepath = os.path.join(out, f"{frame:03}.png")
    bpy.ops.render.render(write_still=True)
