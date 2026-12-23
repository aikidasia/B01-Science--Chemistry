import bpy
import bmesh
import math
import os
import shutil
from mathutils import Vector, Matrix, Euler

WORKSPACE = "/workspace"
MODELS_DIR = os.path.join(WORKSPACE, "assets", "models")
TEX_SRC = os.path.join(WORKSPACE, "assets", "textures", "rover_atlas.jpg")
TEX_TMP = "/tmp/rover_atlas.jpg"

os.makedirs(MODELS_DIR, exist_ok=True)
if os.path.exists(TEX_SRC):
    shutil.copy2(TEX_SRC, TEX_TMP)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_textured_material(name, img_path, tint=(1.0, 1.0, 1.0, 1.0), roughness=0.45, metallic=0.25, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    if img_path and os.path.exists(img_path):
        tex = nodes.new("ShaderNodeTexImage")
        img = bpy.data.images.load(img_path, check_existing=True)
        img.pack()
        tex.image = img

        mix = nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 0.65
        mix.inputs["B"].default_value = tint
        links.new(tex.outputs["Color"], mix.inputs["A"])
        links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    else:
        vcol = nodes.new("ShaderNodeVertexColor")
        vcol.layer_name = "Col"
        mix = nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 0.45
        mix.inputs["B"].default_value = tint
        links.new(vcol.outputs["Color"], mix.inputs["A"])
        links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])

    if emission is not None and emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength

    return mat


def box_project_uv_and_ao(obj, base_color=(0.9, 0.92, 0.95, 1.0)):
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)

    uv_layer = bm.loops.layers.uv.verify()
    col_layer = bm.loops.layers.color.new("Col") if "Col" not in bm.loops.layers.color else bm.loops.layers.color["Col"]

    zs = [v.co.z for v in bm.verts]
    z_min = min(zs) if zs else 0.0
    z_max = max(zs) if zs else 1.0
    z_span = max(z_max - z_min, 0.001)

    for f in bm.faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in f.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * 0.7 + 0.5, co.y * 0.7 + 0.5
            elif ax >= ay:
                u, v = co.y * 0.7 + 0.5, co.z * 0.7 + 0.5
            else:
                u, v = co.x * 0.7 + 0.5, co.z * 0.7 + 0.5
            loop[uv_layer].uv = (u, v)

            h = (co.z - z_min) / z_span
            ao = 0.68 + 0.32 * h
            loop[col_layer] = (
                base_color[0] * ao,
                base_color[1] * ao,
                base_color[2] * ao,
                1.0,
            )

    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def create_beveled_box(name, size, location, mat, bevel_width=0.04, base_color=(0.95, 0.95, 0.98, 1.0)):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel_width > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel_width, segments=2, affect="EDGES", clamp_overlap=True)
    bmesh.ops.translate(bm, vec=Vector(location), verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(mat)
    box_project_uv_and_ao(obj, base_color)
    return obj


def create_cylinder_part(name, radius1, radius2, depth, segments, location, rotation, mat, base_color=(0.9, 0.9, 0.95, 1.0)):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius1,
        radius2=radius2,
        depth=depth,
    )
    rot_mat = Euler(rotation, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=Matrix.Translation(location) @ rot_mat, verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(mat)
    box_project_uv_and_ao(obj, base_color)
    return obj


def join_objects(objs, final_name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    res = bpy.context.view_layer.objects.active
    res.name = final_name
    return res


def export_glb(filepath):
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format="GLB",
        export_lights=False,
        export_cameras=False,
        export_image_format="WEBP",
        export_image_quality=85,
        export_apply=True,
    )


def build_rover():
    clear_scene()
    mat_hull = make_textured_material("RoverHull", TEX_TMP, tint=(1.0, 0.96, 0.9, 1.0), roughness=0.38, metallic=0.22)
    mat_amber = make_textured_material("RoverAmber", TEX_TMP, tint=(1.0, 0.62, 0.14, 1.0), roughness=0.35, metallic=0.30)
    mat_dark = make_textured_material("RoverTracks", TEX_TMP, tint=(0.22, 0.25, 0.30, 1.0), roughness=0.65, metallic=0.45)
    mat_visor = make_textured_material("RoverVisor", None, tint=(0.08, 0.78, 0.95, 1.0), roughness=0.12, metallic=0.7, emission=(0.08, 0.85, 1.0, 1.0), emission_strength=1.4)
    mat_glow = make_textured_material("RoverGlow", None, tint=(0.15, 0.95, 1.0, 1.0), roughness=0.15, metallic=0.2, emission=(0.15, 0.95, 1.0, 1.0), emission_strength=2.8)
    mat_headlight = make_textured_material("RoverHeadlight", None, tint=(1.0, 0.92, 0.65, 1.0), roughness=0.2, metallic=0.1, emission=(1.0, 0.9, 0.6, 1.0), emission_strength=2.2)

    body_parts = []
    # Left and Right armored tread pods (bottom touches z = 0)
    for sx in (-0.36, 0.36):
        body_parts.append(create_beveled_box(f"TrackPod_{sx}", (0.20, 0.86, 0.24), (sx, 0.0, 0.12), mat_dark, bevel_width=0.05))
        body_parts.append(create_beveled_box(f"TrackGuard_{sx}", (0.23, 0.72, 0.07), (sx, 0.0, 0.25), mat_amber, bevel_width=0.02))
        # Bogie wheels along each track
        for wy in (-0.30, 0.0, 0.30):
            body_parts.append(create_cylinder_part(f"Wheel_{sx}_{wy}", 0.09, 0.09, 0.22, 10, (sx, wy, 0.10), (0, math.pi / 2, 0), mat_dark))

    # Main lower chassis deck
    body_parts.append(create_beveled_box("ChassisBase", (0.56, 0.78, 0.18), (0.0, -0.02, 0.24), mat_dark, bevel_width=0.03))
    # Upper expedition ceramic hull
    body_parts.append(create_beveled_box("UpperHull", (0.52, 0.66, 0.24), (0.0, 0.0, 0.42), mat_hull, bevel_width=0.05))
    # Front angled sensor bumper + amber trim
    body_parts.append(create_beveled_box("FrontBumper", (0.54, 0.14, 0.14), (0.0, 0.38, 0.30), mat_amber, bevel_width=0.03))
    # Glowing front canopy visor
    body_parts.append(create_beveled_box("Visor", (0.42, 0.10, 0.14), (0.0, 0.31, 0.45), mat_visor, bevel_width=0.02))
    # Headlights
    for hx in (-0.18, 0.18):
        body_parts.append(create_cylinder_part(f"Headlight_{hx}", 0.04, 0.04, 0.05, 8, (hx, 0.44, 0.31), (math.pi / 2, 0, 0), mat_headlight))
    # Rear battery pack + thruster vents
    body_parts.append(create_beveled_box("RearPack", (0.44, 0.18, 0.22), (0.0, -0.38, 0.40), mat_amber, bevel_width=0.03))
    # Turret base collar (at z = 0.56)
    body_parts.append(create_cylinder_part("TurretBase", 0.14, 0.12, 0.08, 12, (0.0, -0.04, 0.57), (0, 0, 0), mat_dark))

    rover_body = join_objects(body_parts, "RoverBody")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    # Build Spectrometer Dish as separate articulated child pivoted at (0, -0.04, 0.61)
    pivot_loc = Vector((0.0, -0.04, 0.61))
    dish_parts = []
    # Mast stem
    dish_parts.append(create_cylinder_part("MastStem", 0.045, 0.035, 0.18, 10, (0.0, 0.0, 0.09), (0, 0, 0), mat_dark))
    # Tilted parabolic dish (built with a hollowed cone/frustum)
    mesh_dish = bpy.data.meshes.new("DishBowl")
    obj_dish = bpy.data.objects.new("DishBowl", mesh_dish)
    bpy.context.collection.objects.link(obj_dish)
    bm = bmesh.new()
    # Outer dish cone
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=14, radius1=0.06, radius2=0.26, depth=0.10)
    # Tilt forward slightly (+Y)
    tilt = Matrix.Translation((0.0, 0.03, 0.24)) @ Matrix.Rotation(math.radians(-38), 4, "X")
    bmesh.ops.transform(bm, matrix=tilt, verts=bm.verts)
    bm.to_mesh(mesh_dish)
    bm.free()
    obj_dish.data.materials.append(mat_hull)
    box_project_uv_and_ao(obj_dish, (0.96, 0.96, 1.0, 1.0))
    dish_parts.append(obj_dish)

    # Dish glowing emitter ring + central spectrometer core
    mesh_core = bpy.data.meshes.new("DishCore")
    obj_core = bpy.data.objects.new("DishCore", mesh_core)
    bpy.context.collection.objects.link(obj_core)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.075)
    bmesh.ops.transform(bm, matrix=Matrix.Translation((0.0, 0.08, 0.28)), verts=bm.verts)
    bm.to_mesh(mesh_core)
    bm.free()
    obj_core.data.materials.append(mat_glow)
    box_project_uv_and_ao(obj_core, (0.2, 0.95, 1.0, 1.0))
    dish_parts.append(obj_core)

    dish_group = join_objects(dish_parts, "SpectrometerDish")
    dish_group.location = pivot_loc
    dish_group.parent = rover_body
    # Ensure exact grounding at minZ = 0
    bpy.context.view_layer.update()
    export_glb(os.path.join(MODELS_DIR, "rover.glb"))
    print("Exported rover.glb")


def build_crystal():
    clear_scene()
    mat_crystal = make_textured_material(
        "EnergyCrystalMat",
        None,
        tint=(0.15, 0.95, 0.85, 1.0),
        roughness=0.14,
        metallic=0.15,
        emission=(0.10, 0.92, 0.82, 1.0),
        emission_strength=1.5,
    )
    mat_collar = make_textured_material("CrystalCollar", TEX_TMP, tint=(0.30, 0.35, 0.42, 1.0), roughness=0.45, metallic=0.65)

    parts = []
    # Grounded hexagonal collar base (bottom at z=0)
    parts.append(create_cylinder_part("BaseCollar", 0.28, 0.22, 0.12, 6, (0, 0, 0.06), (0, 0, 0), mat_collar))

    def make_shard(name, r, h, loc, rot):
        mesh = bpy.data.meshes.new(name)
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        bm = bmesh.new()
        # Hexagonal prism + pointed tip
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=6, radius1=r, radius2=r * 0.72, depth=h * 0.72)
        # Shift so bottom is at z=0
        bmesh.ops.translate(bm, vec=Vector((0, 0, h * 0.36)), verts=bm.verts)
        # Add pointed tip cone
        ret = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=6, radius1=r * 0.72, radius2=0.005, depth=h * 0.32)
        bmesh.ops.translate(bm, vec=Vector((0, 0, h * 0.72 + h * 0.16)), verts=ret["verts"])
        bmesh.ops.transform(bm, matrix=Matrix.Translation(loc) @ Euler(rot, "XYZ").to_matrix().to_4x4(), verts=bm.verts)
        bm.to_mesh(mesh)
        bm.free()
        obj.data.materials.append(mat_crystal)
        box_project_uv_and_ao(obj, (0.35, 1.0, 0.92, 1.0))
        return obj

    parts.append(make_shard("MainSpire", 0.16, 0.92, (0.0, 0.0, 0.08), (0.0, 0.0, 0.0)))
    parts.append(make_shard("Shard1", 0.10, 0.56, (0.14, 0.06, 0.08), (0.18, -0.32, 0.4)))
    parts.append(make_shard("Shard2", 0.09, 0.50, (-0.13, 0.08, 0.08), (-0.22, 0.28, 1.5)))
    parts.append(make_shard("Shard3", 0.085, 0.44, (0.0, -0.14, 0.08), (0.30, 0.10, 2.7)))

    join_objects(parts, "EnergyCrystal")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    export_glb(os.path.join(MODELS_DIR, "crystal.glb"))
    print("Exported crystal.glb")


def build_upgrade_pod():
    clear_scene()
    mat_gold = make_textured_material("UpgradeGold", TEX_TMP, tint=(1.0, 0.78, 0.22, 1.0), roughness=0.28, metallic=0.65)
    mat_core = make_textured_material(
        "UpgradeCore",
        None,
        tint=(0.45, 0.85, 1.0, 1.0),
        roughness=0.12,
        metallic=0.2,
        emission=(0.35, 0.82, 1.0, 1.0),
        emission_strength=2.2,
    )
    mat_base = make_textured_material("UpgradeBase", TEX_TMP, tint=(0.25, 0.30, 0.38, 1.0), roughness=0.5, metallic=0.5)

    parts = []
    # Grounded pedestal ring (z=0)
    parts.append(create_cylinder_part("PodBase", 0.26, 0.20, 0.10, 8, (0, 0, 0.05), (0, 0, 0), mat_base))
    # 3 angled struts
    for i in range(3):
        ang = i * (2 * math.pi / 3)
        sx = math.cos(ang) * 0.16
        sy = math.sin(ang) * 0.16
        parts.append(create_beveled_box(f"Strut_{i}", (0.05, 0.05, 0.34), (sx, sy, 0.22), mat_gold, bevel_width=0.01))
    # Upper scanner ring
    parts.append(create_cylinder_part("TopRing", 0.24, 0.24, 0.06, 12, (0, 0, 0.42), (0.22, 0.0, 0.0), mat_gold))
    # Glowing octahedron core
    mesh_oct = bpy.data.meshes.new("ScannerCore")
    obj_oct = bpy.data.objects.new("ScannerCore", mesh_oct)
    bpy.context.collection.objects.link(obj_oct)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.16)
    bmesh.ops.scale(bm, vec=Vector((1.0, 1.0, 1.35)), verts=bm.verts)
    bmesh.ops.translate(bm, vec=Vector((0, 0, 0.42)), verts=bm.verts)
    bm.to_mesh(mesh_oct)
    bm.free()
    obj_oct.data.materials.append(mat_core)
    box_project_uv_and_ao(obj_oct, (0.45, 0.9, 1.0, 1.0))
    parts.append(obj_oct)

    join_objects(parts, "UpgradePod")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    export_glb(os.path.join(MODELS_DIR, "upgrade_pod.glb"))
    print("Exported upgrade_pod.glb")


if __name__ == "__main__":
    build_rover()
    build_crystal()
    build_upgrade_pod()
