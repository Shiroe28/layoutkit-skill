"""
layoutkit Blender lane: render a hero visual that matches a design.md.

Run headless (Blender 4.2+):
    blender -b -P blender/render_hero.py -- --design design.md --out renders/hero.png

Check what would be rendered without Blender (plain Python 3.9+):
    python blender/render_hero.py --design design.md --dry-run

Options (after the `--` when running inside Blender):
    --design PATH        design.md (or a tokens .json). Required.
    --out PATH           Output PNG. Default: renders/hero.png
    --prop NAME          abstract | pedestal | stack. Default: abstract
    --width / --height   Resolution. Default: 1600 x 1000
    --engine NAME        eevee | cycles. Default: eevee
    --samples N          Render samples. Default: 64
    --view NAME          standard | agx. Default: standard (keeps palette colors faithful)
    --transparent        Transparent background; the backdrop only catches shadows (Cycles).
    --save-blend PATH    Also save the .blend file for hand editing.
    --dry-run            Print the resolved render plan as JSON and exit.
"""
import argparse
import json
import math
import os
import re
import sys
import tempfile

try:
    import bpy  # type: ignore
    import bmesh  # type: ignore
except ImportError:  # running outside Blender (dry run)
    bpy = None
    bmesh = None


# ---------------------------------------------------------------- tokens

TOKENS_RE = re.compile(r"<!--\s*layoutkit:tokens:start\s*-->\s*```(?:json)?\s*(.*?)```", re.S)


def load_tokens(path):
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    if path.lower().endswith(".json"):
        data = json.loads(text)
    else:
        m = TOKENS_RE.search(text)
        if not m:
            raise SystemExit("No layoutkit tokens block found in %s (see rules/design-md.md)" % path)
        data = json.loads(m.group(1))
    if data.get("layoutkit") != 1:
        raise SystemExit("Unsupported layoutkit version: %r" % data.get("layoutkit"))
    return data


def hex_to_linear(hex_color):
    """'#RRGGBB' (sRGB) -> (r, g, b, 1.0) in linear space, which is what Blender materials expect."""
    h = hex_color.lstrip("#")
    if len(h) != 6:
        raise ValueError("Expected #RRGGBB, got %r" % hex_color)
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255.0
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2], 1.0)


def luminance(hex_color):
    r, g, b, _ = hex_to_linear(hex_color)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


# Light rigs: (name, location, rotation_euler degrees, size, energy W, warmth -1..1)
RIGS = {
    "soft-studio": {
        "world": 0.35,
        "lights": [
            ("Key", (4.0, -4.0, 5.0), (50, 0, 45), 5.0, 900, 0.15),
            ("Fill", (-5.0, -3.0, 3.0), (65, 0, -60), 6.0, 300, -0.05),
            ("Rim", (0.0, 5.0, 4.0), (-60, 0, 180), 3.0, 450, 0.0),
        ],
    },
    "high-key": {
        "world": 0.8,
        "lights": [
            ("Key", (3.0, -5.0, 6.0), (45, 0, 30), 8.0, 1200, 0.0),
            ("Fill", (-5.0, -4.0, 4.0), (60, 0, -50), 8.0, 700, 0.0),
            ("Top", (0.0, 0.0, 8.0), (0, 0, 0), 6.0, 500, 0.0),
        ],
    },
    "low-key": {
        "world": 0.05,
        "lights": [
            ("Key", (4.5, -2.5, 4.0), (60, 0, 60), 2.5, 700, 0.2),
            ("Rim", (-2.0, 4.5, 3.5), (-65, 0, 200), 1.5, 600, -0.1),
        ],
    },
}


def build_plan(tokens, args):
    color = tokens["color"]
    render = tokens.get("render") or {}
    lighting = render.get("lighting", "soft-studio")
    if lighting not in RIGS:
        lighting = "soft-studio"
    material = render.get("material", "matte")
    background = render.get("background", color["bg"])
    primary = render.get("primary", color["accent"])
    secondary = render.get("secondary", color["text"])
    # Support surface sits one step off the backdrop, like `surface` on the page.
    support = color.get("surface", background)
    radius_px = tokens.get("radius", 4)
    return {
        "name": tokens.get("name", "design"),
        "lighting": lighting,
        "material": material,
        "roughness": 0.65 if material == "matte" else 0.32,
        "colors": {"backdrop": background, "primary": primary, "secondary": secondary, "support": support},
        "dark": luminance(background) < 0.08,
        # Map the UI radius token to a bevel so the render shares the interface's corner language.
        "bevel": round(min(0.25, 0.02 + radius_px * 0.012), 3),
        "prop": args.prop,
        "resolution": [args.width, args.height],
        "engine": args.engine,
        "samples": args.samples,
        "view": args.view,
        "transparent": args.transparent,
        "out": os.path.abspath(args.out),
    }


# ---------------------------------------------------------------- scene

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_material(name, hex_color, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_linear(hex_color)
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def cyclorama(mat):
    """Seamless floor-to-wall backdrop: an L profile with a rounded cove, extruded along X."""
    mesh = bpy.data.meshes.new("Cyclorama")
    obj = bpy.data.objects.new("Cyclorama", mesh)
    bpy.context.collection.objects.link(obj)
    cove_r, cove_y = 4.0, 4.0  # cove radius; y where the wall starts
    # (y, z) points: flat floor, quarter-circle cove, vertical wall.
    profile = [(-60.0, 0.0)]
    for i in range(17):
        a = (math.pi / 2) * i / 16
        profile.append((cove_y - cove_r + math.sin(a) * cove_r, cove_r - math.cos(a) * cove_r))
    profile.append((cove_y, 40.0))
    bm = bmesh.new()
    half = 60.0
    left = [bm.verts.new((-half, y, z)) for y, z in profile]
    right = [bm.verts.new((half, y, z)) for y, z in profile]
    for i in range(len(profile) - 1):
        bm.faces.new((left[i], right[i], right[i + 1], left[i + 1]))
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    mesh.materials.append(mat)
    return obj


def bevelled(obj, width, segments=6):
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_smooth()
    return obj


def add(kind, name, mat, location, scale=(1, 1, 1), rotation=(0, 0, 0), bevel=0.0):
    if kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=location)
    elif kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, location=location)
    elif kind == "cylinder":
        bpy.ops.mesh.primitive_cylinder_add(vertices=96, location=location)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=96, minor_segments=32, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.rotation_euler = tuple(math.radians(r) for r in rotation)
    obj.data.materials.append(mat)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel and kind in ("cube", "cylinder"):
        bevelled(obj, bevel)
    else:
        bpy.ops.object.shade_smooth()
    return obj


def build_props(plan, mats):
    b = plan["bevel"]
    p, s, sup = mats["primary"], mats["secondary"], mats["support"]
    if plan["prop"] == "pedestal":
        add("cylinder", "Pedestal", sup, (0, 0, 0.6), scale=(1.6, 1.6, 0.6), bevel=b)
        add("sphere", "Hero", p, (0, 0, 2.2), scale=(1.0, 1.0, 1.0))
    elif plan["prop"] == "stack":
        add("cube", "SlabLow", sup, (0, 0, 0.25), scale=(2.0, 1.4, 0.25), rotation=(0, 0, 8), bevel=b)
        add("cube", "SlabMid", s, (0.2, -0.1, 0.75), scale=(1.5, 1.05, 0.25), rotation=(0, 0, -6), bevel=b)
        add("cube", "SlabTop", p, (0.35, -0.15, 1.25), scale=(1.0, 0.7, 0.25), rotation=(0, 0, 14), bevel=b)
    else:  # abstract: one dominant accent form, one secondary, one support. Same 90/8/2 idea as the page.
        add("cube", "Block", sup, (-1.4, 0.6, 0.9), scale=(0.9, 0.9, 0.9), rotation=(0, 0, 20), bevel=b)
        add("sphere", "Hero", p, (0.6, -0.2, 1.1), scale=(1.1, 1.1, 1.1))
        add("cylinder", "Disc", s, (2.1, 0.9, 0.18), scale=(0.75, 0.75, 0.18), bevel=b)


def warm_tint(warmth):
    """warmth -1..1 -> a subtle cool..amber light color, so the palette stays in charge."""
    if warmth >= 0:
        return (1.0, 1.0 - warmth * 0.12, 1.0 - warmth * 0.25)
    return (1.0 + warmth * 0.15, 1.0 + warmth * 0.05, 1.0)


def build_lights(plan):
    rig = RIGS[plan["lighting"]]
    scale = 0.7 if plan["dark"] else 1.0
    for name, loc, rot, size, energy, warmth in rig["lights"]:
        data = bpy.data.lights.new(name, type="AREA")
        data.shape = "DISK"
        data.size = size
        data.energy = energy * scale
        data.color = warm_tint(warmth)
        obj = bpy.data.objects.new(name, data)
        obj.location = loc
        obj.rotation_euler = tuple(math.radians(r) for r in rot)
        bpy.context.collection.objects.link(obj)
        # Aim every light at the subject.
        con = obj.constraints.new("TRACK_TO")
        con.target = bpy.data.objects.get("Target")
        con.track_axis = "TRACK_NEGATIVE_Z"
        con.up_axis = "UP_Y"


def build_world(plan):
    world = bpy.data.worlds.new("World")
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = hex_to_linear(plan["colors"]["backdrop"])
    bg.inputs["Strength"].default_value = RIGS[plan["lighting"]]["world"]
    bpy.context.scene.world = world


def build_camera(plan):
    target = bpy.data.objects.new("Target", None)
    # Aim at the middle of the prop so taller arrangements (pedestal) stay in frame.
    target.location = (0.3, 0.2, {"pedestal": 1.5, "stack": 0.7}.get(plan["prop"], 0.9))
    bpy.context.collection.objects.link(target)
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.lens = 65
    cam_data.dof.use_dof = True
    cam_data.dof.focus_object = target
    cam_data.dof.aperture_fstop = 5.6
    cam = bpy.data.objects.new("Camera", cam_data)
    pull = 1.15 if plan["prop"] == "pedestal" else 1.0
    cam.location = (7.5 * pull, -9.5 * pull, 4.2 * pull)
    bpy.context.collection.objects.link(cam)
    con = cam.constraints.new("TRACK_TO")
    con.target = target
    con.track_axis = "TRACK_NEGATIVE_Z"
    con.up_axis = "UP_Y"
    bpy.context.scene.camera = cam


def use_gpu(scene):
    """Render Cycles on the GPU when one is available; CPU otherwise."""
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
    except KeyError:
        return
    for kind in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
        try:
            prefs.compute_device_type = kind
        except TypeError:
            continue
        prefs.get_devices()
        if any(d.type == kind for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == kind
            scene.cycles.device = "GPU"
            print("layoutkit: Cycles on GPU (%s)" % kind)
            return


def set_engine(scene, plan):
    if plan["engine"] == "cycles":
        scene.render.engine = "CYCLES"
        scene.cycles.samples = plan["samples"]
        scene.cycles.use_denoising = True
        use_gpu(scene)
        return
    # The EEVEE enum is BLENDER_EEVEE_NEXT in 4.2-4.x and BLENDER_EEVEE in 5.x.
    engines = [e.identifier for e in scene.render.bl_rna.properties["engine"].enum_items]
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
    eevee = scene.eevee
    if hasattr(eevee, "taa_render_samples"):
        eevee.taa_render_samples = plan["samples"]
    if hasattr(eevee, "use_raytracing"):
        eevee.use_raytracing = True


def set_color_management(scene, plan):
    vs = scene.view_settings
    options = [e.identifier for e in vs.bl_rna.properties["view_transform"].enum_items]
    if plan["view"] == "agx" and "AgX" in options:
        vs.view_transform = "AgX"
    else:
        vs.view_transform = "Standard"
    vs.look = "None"


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def calibrate_exposure(scene, plan):
    """Render a small frame with headroom, measure the wall, and set exposure so it lands on the backdrop hex.

    Without this, bright rigs on light palettes clip to white and the floor, its shadows and the
    support objects disappear. Exposure scales linear light, so one measurement is enough.
    """
    r, vs = scene.render, scene.view_settings
    keep = (r.resolution_x, r.resolution_y, r.filepath)
    eevee_samples = getattr(scene.eevee, "taa_render_samples", None)
    cycles_samples = scene.cycles.samples if plan["engine"] == "cycles" else None
    base = -4.0
    vs.exposure = base
    r.resolution_x = 160
    r.resolution_y = max(1, round(160 * plan["resolution"][1] / plan["resolution"][0]))
    if eevee_samples is not None:
        scene.eevee.taa_render_samples = 8
    if cycles_samples is not None:
        scene.cycles.samples = 8
    tmp = os.path.join(tempfile.gettempdir(), "layoutkit-calibrate.png")
    r.filepath = tmp
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(tmp)
    w, h = img.size
    px = img.pixels[:]
    values = []
    for y in range(h - 1, h - 1 - max(1, h // 8), -1):  # top rows: the wall behind the subject
        for x in range(w):
            i = (y * w + x) * 4
            values.append(0.2126 * srgb_to_linear(px[i]) + 0.7152 * srgb_to_linear(px[i + 1]) + 0.0722 * srgb_to_linear(px[i + 2]))
    bpy.data.images.remove(img)
    os.remove(tmp)
    values.sort()
    measured = values[len(values) // 2]
    target = luminance(plan["colors"]["backdrop"])
    vs.exposure = max(-8.0, min(4.0, base + math.log2(target / measured))) if measured > 0 else 0.0
    r.resolution_x, r.resolution_y, r.filepath = keep
    if eevee_samples is not None:
        scene.eevee.taa_render_samples = eevee_samples
    if cycles_samples is not None:
        scene.cycles.samples = cycles_samples
    print("layoutkit: exposure %.2f (wall measured %.4f, target %.4f)" % (vs.exposure, measured, target))


def render(plan, save_blend=None):
    clear_scene()
    scene = bpy.context.scene
    r = plan["roughness"]
    c = plan["colors"]
    mats = {
        "backdrop": make_material("Backdrop", c["backdrop"], 0.9),
        "primary": make_material("Primary", c["primary"], r),
        "secondary": make_material("Secondary", c["secondary"], r),
        "support": make_material("Support", c["support"], r),
    }
    backdrop = cyclorama(mats["backdrop"])
    build_camera(plan)
    build_props(plan, mats)
    build_lights(plan)
    build_world(plan)
    set_engine(scene, plan)
    set_color_management(scene, plan)

    scene.render.resolution_x, scene.render.resolution_y = plan["resolution"]
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA" if plan["transparent"] else "RGB"
    scene.render.film_transparent = plan["transparent"]
    if plan["transparent"]:
        if plan["engine"] == "cycles":
            backdrop.is_shadow_catcher = True
        else:
            backdrop.hide_render = True

    if not plan["transparent"]:
        calibrate_exposure(scene, plan)

    os.makedirs(os.path.dirname(plan["out"]) or ".", exist_ok=True)
    scene.render.filepath = plan["out"]
    if save_blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(save_blend))
    bpy.ops.render.render(write_still=True)
    print("layoutkit: wrote %s" % plan["out"])


# ---------------------------------------------------------------- cli

def parse_args(argv):
    if "--" in argv:
        argv = argv[argv.index("--") + 1:]
    elif bpy is not None:
        argv = []
    else:
        argv = argv[1:]
    ap = argparse.ArgumentParser(prog="render_hero.py", description="Render a design.md-matched hero visual.")
    ap.add_argument("--design", required=True)
    ap.add_argument("--out", default="renders/hero.png")
    ap.add_argument("--prop", choices=["abstract", "pedestal", "stack"], default="abstract")
    ap.add_argument("--width", type=int, default=1600)
    ap.add_argument("--height", type=int, default=1000)
    ap.add_argument("--engine", choices=["eevee", "cycles"], default="eevee")
    ap.add_argument("--samples", type=int, default=64)
    ap.add_argument("--view", choices=["standard", "agx"], default="standard")
    ap.add_argument("--transparent", action="store_true")
    ap.add_argument("--save-blend")
    ap.add_argument("--dry-run", action="store_true")
    return ap.parse_args(argv)


def main():
    args = parse_args(sys.argv)
    plan = build_plan(load_tokens(args.design), args)
    if args.dry_run or bpy is None:
        print(json.dumps(plan, indent=2))
        if bpy is None and not args.dry_run:
            print("bpy not available: run inside Blender to render.", file=sys.stderr)
        return
    render(plan, args.save_blend)


if __name__ == "__main__":
    main()
