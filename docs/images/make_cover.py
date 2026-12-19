"""
Render the README cover: the studio screenshot on a panel in a layoutkit scene.

Uses the scene builders from blender/render_hero.py, so the palette, lighting
and exposure follow the same design.md rules as any other render.

    blender -b -P docs/images/make_cover.py -- --design DESIGN.md --shot docs/images/studio-editing.webp --out cover.png
    ffmpeg -i cover.png -vf scale=1600:-1 -c:v libwebp -quality 86 docs/images/cover.webp

The committed cover used the studio's default design (Editorial palette) and
needs the exposure calibration in blender/render_hero.py.
"""
import argparse
import math
import os
import sys

import bpy  # type: ignore

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "blender"))
import render_hero as rh  # noqa: E402


def screen(path, width, height, location):
    """A thin bevelled panel with the screenshot on its front face."""
    frame = rh.make_material("Frame", "#1C1A17", 0.5)
    rh.add("cube", "Panel", frame, location, scale=(width / 2 + 0.06, 0.05, height / 2 + 0.06), bevel=0.03)
    bpy.ops.mesh.primitive_plane_add(location=(location[0], location[1] - 0.056, location[2]))
    plane = bpy.context.active_object
    plane.name = "Screen"
    plane.scale = (width / 2, height / 2, 1)
    plane.rotation_euler = (math.radians(90), 0, 0)
    mat = bpy.data.materials.new("ScreenImage")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.abspath(path))
    emit = nodes.new("ShaderNodeEmission")
    out = nodes.new("ShaderNodeOutputMaterial")
    links.new(tex.outputs["Color"], emit.inputs["Color"])
    links.new(emit.outputs["Emission"], out.inputs["Surface"])
    plane.data.materials.append(mat)
    return emit


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--design", required=True)
    ap.add_argument("--shot", required=True)
    ap.add_argument("--out", default="docs/images/cover.png")
    ap.add_argument("--samples", type=int, default=128)
    a = ap.parse_args(argv)

    args = argparse.Namespace(prop="abstract", width=2400, height=1200, engine="cycles", samples=a.samples,
                              view="standard", transparent=False, out=a.out)
    plan = rh.build_plan(rh.load_tokens(a.design), args)
    rh.clear_scene()
    scene = bpy.context.scene
    c, r = plan["colors"], plan["roughness"]
    mats = {k: rh.make_material(k, c[k], r) for k in ("primary", "secondary", "support")}
    rh.cyclorama(rh.make_material("Backdrop", c["backdrop"], 0.9))

    # Plinth, screen standing on it, and the accent and secondary forms beside it.
    rh.add("cube", "Plinth", mats["support"], (0, 0.4, 0.15), scale=(2.4, 0.9, 0.15), bevel=plan["bevel"])
    emit = screen(a.shot, 3.6, 2.25, (0, 0.4, 0.3 + 2.25 / 2 + 0.06))
    rh.add("sphere", "Hero", mats["primary"], (2.9, 0.2, 0.5), scale=(0.5, 0.5, 0.5))
    rh.add("cylinder", "Disc", mats["secondary"], (-3.0, 0.3, 0.1), scale=(0.5, 0.5, 0.1), bevel=plan["bevel"])

    target = bpy.data.objects.new("Target", None)
    target.location = (0, 0.4, 1.35)
    bpy.context.collection.objects.link(target)
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.lens = 45
    cam = bpy.data.objects.new("Camera", cam_data)
    cam.location = (2.0, -10.5, 2.7)
    bpy.context.collection.objects.link(cam)
    con = cam.constraints.new("TRACK_TO")
    con.target, con.track_axis, con.up_axis = target, "TRACK_NEGATIVE_Z", "UP_Y"
    scene.camera = cam

    rh.build_lights(plan)
    rh.build_world(plan)
    rh.set_engine(scene, plan)
    rh.set_color_management(scene, plan)
    scene.render.resolution_x, scene.render.resolution_y = plan["resolution"]
    scene.render.image_settings.file_format = "PNG"

    rh.calibrate_exposure(scene, plan)
    # Show the screenshot at its own colors whatever exposure the backdrop needed.
    emit.inputs["Strength"].default_value = 2 ** -scene.view_settings.exposure

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    scene.render.filepath = os.path.abspath(a.out)
    bpy.ops.render.render(write_still=True)
    print("layoutkit: wrote %s" % scene.render.filepath)


main()
