# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy==2.5.5", "pillow==13.0.0", "ufbx==0.0.5", "embreex==4.4.0.post1"]
# ///
"""Bake the CC character, G2-Combat and the CheyTac rifle into first-person GLB files."""

from collections import defaultdict
from io import BytesIO
import gc
import json
import os
from pathlib import Path
import struct
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageOps
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
import ufbx


def unit(v):
    return v / np.maximum(1e-10, np.linalg.norm(v, axis=-1, keepdims=True))


def frame(direction, up):
    forward = unit(direction)
    right = unit(np.cross(forward, up))
    return np.column_stack((right, np.cross(right, forward), -forward))


def bend(source, target):
    a, b = unit(source), unit(target)
    x, y, z = np.cross(a, b)
    k = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + k + k @ k / (1 + a @ b)


def smooth(v):
    t = np.clip(v, 0, 1)
    return t * t * (3 - 2 * t)


# Joints exported for the runtime rig. Everything else is baked into the torso.
JOINTS = ["Torso"] + [side + part for side in ("L_", "R_") for part in ("Thigh", "Knee", "Calf", "Foot")]


def joint_index(name):
    """Map a source bone to the exported joint that carries it."""
    side, _, part = name.partition("_")
    if side not in ("L", "R"):
        return 0
    if part.startswith("Thigh"):
        joint = "Thigh"
    elif part == "KneeShareBone":
        joint = "Knee"
    elif part.startswith("Calf"):
        joint = "Calf"
    elif part == "Foot" or "Toe" in part:
        joint = "Foot"
    else:
        return 0
    return JOINTS.index(side + "_" + joint)


def stand(points):
    # Centimetres. Rigid below the waist, so bones keep their real length. The
    # pelvis drops 2.5 cm (knees unlock) and the spine leans back by 5 cm in total.
    p = np.array(points, dtype=float)
    p[..., 1] -= 2.5
    p[..., 2] += 25 + 5 * smooth((np.asarray(points)[..., 1] - 98) / 46)
    return p


def rotation(axis, angle):
    x, y, z = unit(np.asarray(axis, dtype=float))
    k = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + np.sin(angle) * k + (1 - np.cos(angle)) * k @ k


# Meshes that follow the runtime rig.
SKINNED = ("Body", "LeftArm")
KEEP = []


def read_clusters(mesh):
    """Copy skin data once. ufbx 0.0.5 crashes if its wrappers are released."""
    skin = mesh.skin_deformers[0]
    clusters = list(skin.clusters)
    bones = [c.bone_node for c in clusters]
    KEEP.extend((skin, clusters, bones))
    return [
        (b.name.removeprefix("CC_Base_"), np.array(list(c.vertices), dtype=int), np.array(list(c.weights)))
        for b, c in zip(bones, clusters)
    ]


def skin_weights(clusters, count):
    """Dense weights over JOINTS, limited to the four strongest influences."""
    weights = np.zeros((count, len(JOINTS)))
    for name, ids, values in clusters:
        if len(ids):
            weights[ids, joint_index(name)] += values
    weights[weights.sum(1) < 1e-6, 0] = 1
    limit = np.sort(weights, axis=1)[:, -4:-3]
    weights[weights < limit] = 0
    return weights / weights.sum(1, keepdims=True)


def finger_chain(transforms, bones, name, palm, target, path, thumb=False):
    """Align the phalanges with the contact points without twisting the nails."""
    for j, end in enumerate(path, 1):
        key = name + str(j)
        base = bones[key]
        axis = bones[name + str(j + 1)] - base if j < 3 else base - bones[name + "2"]
        direction = end - target
        if thumb:
            rot = bend(palm @ axis, direction) @ palm
        else:
            rot = frame(direction, [0, 1, 0]) @ frame(axis, [0, 0, -1]).T
        if j < 3:
            # Match both endpoints along the bone while preserving its width.
            rot += np.outer(direction - rot @ axis, axis)/(axis @ axis)
        transforms[key] = (base, target, rot)
        target = np.array(end)


THUMB = [(-0.42, 0.1, -0.9), (0.02, -0.25, -0.97), (0.3, -0.6, -0.74)]


def grip_pose(bones):
    wrist = bones["R_Hand"]
    grip = np.array([0.24, -0.87, -0.28])
    palm = frame([0.38, 0.093, -1], [-0.12, 1, -0.11]) @ frame(
        bones["R_Mid1"] - wrist, bones["R_Index1"] - bones["R_Pinky1"]
    ).T
    transforms = {"R_Hand": (wrist, grip, palm)}
    forearm = bones["R_ForearmTwist01"] - wrist
    fore = bend(palm @ forearm, [6, -6.5, 23]) @ palm
    for part in ("ForearmTwist01", "ForearmTwist02", "ElbowShareBone", "UpperarmTwist01", "UpperarmTwist02"):
        transforms["R_" + part] = (wrist, grip, fore)
    paths = {
        "Index": [(1.76, 1.83, -11.84), (-0.28, 1.8, -12.96), (-1.8, 1.81, -11.42)],
        "Mid": [(1.26, -0.88, -9.84), (-1.67, -0.62, -9.32), (-2.13, -0.34, -7.1)],
        "Ring": [(1.02, -2.32, -9.41), (-1.58, -2.11, -8.91), (-2.05, -1.76, -6.81)],
        "Pinky": [(0.8, -3.72, -8.94), (-1.36, -3.48, -8.52), (-1.98, -3.12, -6.97)],
    }
    # The thumb folds over the middle finger. Directions only, bones keep their length.
    thumb = [bones["R_Thumb" + str(j)] for j in (1, 2, 3)]
    joint = grip + palm @ (thumb[0] - wrist)
    paths["Thumb"] = []
    lengths = [np.linalg.norm(thumb[1] - thumb[0]), np.linalg.norm(thumb[2] - thumb[1])]
    for length, direction in zip(lengths + lengths[1:], THUMB):
        joint = joint + length * unit(np.array(direction))
        paths["Thumb"].append(joint)
    for finger, path in paths.items():
        name = "R_" + finger
        target = grip + palm @ (bones[name + "1"] - wrist)
        finger_chain(transforms, bones, name, palm, target, path, finger == "Thumb")
    return transforms


def relaxed_arm(bones):
    """Left arm hanging beside the body with a soft elbow and curled fingers."""
    shoulder, elbow, wrist = (bones["L_" + n] for n in ("Upperarm", "Forearm", "Hand"))
    upper = bend(elbow - shoulder, [-0.33, -0.94, 0.12])
    fore = bend(upper @ (wrist - elbow), [-0.10, -0.95, -0.36]) @ upper
    hand = bend(fore @ (bones["L_Mid1"] - wrist), [0.06, -0.96, -0.28]) @ fore
    at_shoulder = stand(shoulder)
    at_elbow = at_shoulder + upper @ (elbow - shoulder)
    at_wrist = at_elbow + fore @ (wrist - elbow)
    transforms = {"L_Hand": (wrist, at_wrist, hand)}
    for part in ("Upperarm", "UpperarmTwist01", "UpperarmTwist02"):
        transforms["L_" + part] = (shoulder, at_shoulder, upper)
    for part in ("Forearm", "ForearmTwist01", "ForearmTwist02"):
        transforms["L_" + part] = (elbow, at_elbow, fore)
    # The elbow helper takes the mean rotation, which keeps the joint round.
    transforms["L_ElbowShareBone"] = (elbow, at_elbow, bend(elbow - shoulder, (upper @ (elbow - shoulder)) / np.linalg.norm(elbow - shoulder) + (fore @ (wrist - elbow)) / np.linalg.norm(wrist - elbow)))
    knuckles = hand @ (bones["L_Index1"] - bones["L_Pinky1"])
    for i, finger in enumerate(("Thumb", "Index", "Mid", "Ring", "Pinky")):
        base = "L_" + finger
        at, angle = at_wrist + hand @ (bones[base + "1"] - wrist), 0.0
        # Curl towards the thigh.
        tip = hand @ (bones[base + "3"] - bones[base + "1"])
        sign = np.sign((np.cross(knuckles, tip))[0])
        for j in range(1, 4):
            angle += sign * (0.07 if finger == "Thumb" else 0.17 + 0.035 * i)
            rot = rotation(knuckles, angle) @ hand
            transforms[base + str(j)] = (bones[base + str(j)], at, rot)
            if j < 3:
                at = at + rot @ (bones[base + str(j + 1)] - bones[base + str(j)])
    return transforms


def soften_wrist(points, result, bones, transforms):
    # Spread the wrist angle over 7 cm. The source weights change too abruptly.
    elbow, wrist = bones["R_Forearm"], bones["R_Hand"]
    axis = unit(wrist - elbow)
    along = (points - wrist) @ axis
    zone = (points[:, 0] > 45) & (along > -10) & (along < 6)
    along = along[zone]
    t = smooth((along + 9) / 11)[:, None]
    # Fade the correction out, so it never leaves a step in the surface.
    mix = (smooth((along + 10) / 3) * smooth((6 - along) / 5))[:, None]
    pivot, dest, fore = transforms["R_ForearmTwist01"]
    _, _, palm = transforms["R_Hand"]
    local = points[zone] - pivot
    target = dest + (local @ fore.T) * (1 - t) + (local @ palm.T) * t
    result[zone] += (target - result[zone]) * mix


def pose(points, bones, clusters):
    transforms = grip_pose(bones) | relaxed_arm(bones)
    rest = stand(points)
    result = np.zeros_like(points)
    total = np.zeros(len(points))
    for name, ids, weight in clusters:
        if not len(ids):
            continue
        if name in transforms:
            pivot, dest, rot = transforms[name]
            pos = (points[ids] - pivot) @ rot.T + dest
        else:
            pos = rest[ids]
        result[ids] += pos * weight[:, None]
        total[ids] += weight
    result /= np.maximum(total[:, None], 1e-8)
    soften_wrist(points, result, bones, transforms)
    # The first-person forearm has its own origin, separate from the torso.
    torso = (points[:, 0] > 0) & (points[:, 0] < 28)
    result[torso] = rest[torso]
    # Arch the palm over the backstrap instead of treating it as one rigid bone.
    hand = (points[:,0] > 60) & (points[:,0] < 71)
    x,y,z = result[hand].T
    roll = smooth((points[hand,0]-63.5)/3.2) * smooth((points[hand,2]-1.5)/2)
    amount = smooth((z+9)/2)*smooth((-z-2.7)/1.9)
    x += (0.32 + 1.67*smooth((3.4-x)/3.5))*roll*amount
    z += 1.72*(1-roll)*amount*smooth((x+1.9)/1.9)
    result[hand] = np.column_stack((x,y,z))
    # Flex the last joint around the face of the trigger.
    mask = (points[:,0] > 69) & (result[:,1] > 0.5)
    x,y,z = result[mask].T
    z -= smooth((0.82-np.abs(x))/0.48)*smooth((-z-10.6)/0.42)*np.maximum(0,z+11.89)
    result[mask] = np.column_stack((x,y,z))
    # Keep the inner fingers outside the rounded edges of the tapered grip.
    arm = (points[:,0] > 61) & (result[:,1] < 3.2)
    x,y,z = result[arm].T
    dz = z + 6.82 + 0.32*y
    q = np.column_stack((x, dz))
    delta = q - np.clip(q, [-0.82, -1.93],[0.82,1.93])
    correction = unit(delta)*np.maximum(0,0.59-np.linalg.norm(delta,axis=1,keepdims=True))
    result[arm] += correction[:,[0,0,1]]*[1,0,1]
    return result


def clear_surface(points, center, triangles, reach, margin):
    """Project contact vertices out along rays through each horizontal section."""
    scene = EmbreeScene()
    geometry = TriangleMesh(scene, np.ascontiguousarray(triangles,dtype='f'))
    offset = points - center
    direction = unit(offset)
    origins = center + reach*direction
    depth = scene.run(origins.astype("f"),-direction.astype("f"),query="DISTANCE")
    shift = reach - depth - np.linalg.norm(offset,axis=1) + margin
    return points + direction*np.maximum(shift,0)[:,None]


def bake_shading(parts, floor):
    # Cosine-weighted hemisphere occlusion for the fixed pose. Store as
    # vertex colour so neither viewport needs a second shadow pass.
    scene = EmbreeScene()
    geometry = [
        TriangleMesh(scene, np.ascontiguousarray(v[idx, :3].reshape(-1, 3, 3), dtype="f"))
        for _, _, v, idx in parts
    ]
    if floor:
        corners = np.array([[-1, -0.025, -1], [-1, -0.025, 1], [1, -0.025, 1], [1, -0.025, -1]], dtype="f")
        geometry.append(TriangleMesh(scene, corners[[0, 1, 2, 0, 2, 3]].reshape(-1, 3, 3)))
    count = 192
    i = np.arange(count)
    z = (i + 0.5) * 2 / count - 1
    r = np.sqrt(1 - z * z)
    phi = i * np.pi * (3 - np.sqrt(5))
    dirs = np.column_stack((r * np.cos(phi), r * np.sin(phi), z)).astype("f")
    for _, _, vertices, _ in parts:
        for start in range(0, len(vertices), 2048):
            v = vertices[start : start + 2048]
            weights = v[:, 3:6] @ dirs.T
            rows, rays = np.where(weights > 0)
            origins = (v[:, :3] + 0.00035 * v[:, 3:6]).astype("f")
            distance = scene.run(origins[rows], dirs[rays], query="DISTANCE")
            occluded = np.exp(-np.minimum(distance, 1.0) / (0.08 if floor else 0.023))
            contribution = np.bincount(
                rows, weights=weights[rows, rays] * occluded, minlength=len(v)
            )
            v[:, 8] = np.clip(1 - 0.85 * contribution * 4 / count, 0.25, 1)


class Glb:
    def __init__(self):
        self.data = bytearray()
        self.doc = defaultdict(list, asset={"version": "2.0"}, scene=0)
        self.parts = []
        self.joints = {}

    def add(self, table, **entry):
        self.doc[table].append(entry)
        return len(self.doc[table]) - 1

    def blob(self, data):
        view = self.add("bufferViews", buffer=0, byteOffset=len(self.data), byteLength=len(data))
        self.data.extend(data)
        self.data.extend(bytes(-len(self.data) % 4))
        return view

    def texture(self, image, size):
        image = image.convert("RGB")
        image.thumbnail((size, size), Image.Resampling.LANCZOS)
        encoded = BytesIO()
        image.save(encoded, format="JPEG", quality=91, optimize=True)
        index = self.add("images", bufferView=self.blob(encoded.getvalue()), mimeType="image/jpeg")
        return {"index": self.add("textures", source=index)}

    def packed(self, values, component, normalized=False):
        data = np.asarray(values)
        return self.add(
            "accessors",
            componentType=component,
            count=len(data),
            type="VEC4",
            bufferView=self.blob(data.tobytes()),
            normalized=normalized,
        )

    def accessor(self, values, kind):
        scalar = kind == "SCALAR"
        data = np.asarray(values, dtype="<u2" if scalar else "<f4")
        return self.add(
            "accessors",
            componentType=5123 if scalar else 5126,
            count=len(data),
            type=kind,
            bufferView=self.blob(data.tobytes()),
            min=np.atleast_1d(data.min(0)).tolist(),
            max=np.atleast_1d(data.max(0)).tolist(),
        )

    def primitive(self, name, mat, pos, normal, uv, weights=None):
        rows = np.column_stack((pos, normal, uv) if weights is None else (pos, normal, uv, weights))
        vertices, inverse = np.unique(rows, axis=0, return_inverse=True)
        assert len(vertices) < 65535
        self.parts.append(
            (name, mat, np.insert(vertices, 8, 1.0, axis=1), inverse.ravel())
        )

    def rig(self):
        # Flat rig in torso space with identity rest rotations. avatar.ts poses each joint.
        first = len(self.doc["nodes"])
        inverse = np.tile(np.eye(4), (len(JOINTS), 1, 1))
        for i, name in enumerate(JOINTS):
            at = self.joints[name] / 100
            self.add("nodes", name=name, translation=at.tolist())
            inverse[i, 3, :3] = -at
        matrices = self.add(
            "accessors",
            componentType=5126,
            count=len(JOINTS),
            type="MAT4",
            bufferView=self.blob(inverse.astype("<f4").tobytes()),
        )
        self.add("skins", joints=list(range(first, first + len(JOINTS))), inverseBindMatrices=matrices)

    def write(self, path):
        for body in (True, False):
            group = [part for part in self.parts if (part[0] in SKINNED) == body]
            if group:
                bake_shading(group, body)
        meshes = defaultdict(list)
        for name, mat, vertices, inverse in self.parts:
            rgba = np.full((len(vertices), 4), 255, dtype=np.uint8)
            rgba[:, :3] = np.round(vertices[:, 8:9] * 255)
            color = self.packed(rgba, 5121, True)
            attrs = dict(
                POSITION=self.accessor(vertices[:, :3], "VEC3"),
                NORMAL=self.accessor(vertices[:, 3:6], "VEC3"),
                COLOR_0=color,
                TEXCOORD_0=self.accessor(vertices[:, 6:8], "VEC2"),
            )
            if vertices.shape[1] > 9:
                w = vertices[:, 9:]
                top = np.argsort(-w, axis=1)[:, :4]
                value = np.take_along_axis(w, top, 1)
                value = np.round(value / value.sum(1, keepdims=True) * 255).astype(int)
                value[:, 0] += 255 - value.sum(1)
                top[value == 0] = 0
                attrs["JOINTS_0"] = self.packed(top.astype(np.uint8), 5121)
                attrs["WEIGHTS_0"] = self.packed(value.astype(np.uint8), 5121, True)
            meshes[name].append(
                dict(
                    attributes=attrs, material=mat, indices=self.accessor(inverse.ravel(), "SCALAR")
                )
            )

        for name, primitives in meshes.items():
            extra = dict(skin=0) if name in SKINNED else {}
            self.add("nodes", name=name, mesh=self.add("meshes", name=name, primitives=primitives), **extra)
        if self.joints:
            self.rig()
        self.add("scenes", nodes=list(range(len(self.doc["nodes"]))))
        self.add("buffers", byteLength=len(self.data))
        header = json.dumps(self.doc, separators=(",", ":"), allow_nan=False).encode()
        header += b" " * (-len(header) % 4)
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("wb") as f:
            f.write(
                struct.pack(
                    "<4sIIII",
                    b"glTF",
                    2,
                    28 + len(header) + len(self.data),
                    len(header),
                    0x4E4F534A,
                )
            )
            f.write(header)
            f.write(struct.pack("<I4s", len(self.data), b"BIN\0"))
            f.write(self.data)


def refine(points, normals, uv, weights):
    # Split edges on the tangent planes, sharing positions across UV seams.
    a,b,c = np.asarray(points).reshape(-1,3,3).transpose(1,0,2)
    na,nb,nc = np.asarray(normals).reshape(-1,3,3).transpose(1,0,2)
    ta,tb,tc = np.asarray(uv).reshape(-1,3,2).transpose(1,0,2)
    wa,wb,wc = np.asarray(weights).reshape(-1,3,len(JOINTS)).transpose(1,0,2)
    def midpoint(p,q,n,m):
        d = q-p
        shift = m*(m*d).sum(1,keepdims=True)-n*(n*d).sum(1,keepdims=True)
        return (p+q)*0.5+shift*0.115
    def split(a,b,c,ab,bc,ca):
        return np.stack((a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca),axis=1).reshape(-1,a.shape[-1])
    return (split(a,b,c, midpoint(a,b,na,nb),midpoint(b,c,nb,nc),midpoint(c,a,nc,na)),
            split(na,nb,nc,unit(na+nb),unit(nb+nc),unit(nc+na)),
            split(ta,tb,tc,(ta+tb)*.5,(tb+tc)*.5,(tc+ta)*.5),
            split(wa,wb,wc,(wa+wb)*.5,(wb+wc)*.5,(wc+wa)*.5))


def character(glb, source):
    material_ids = {}
    scene = ufbx.load_file(str(source))
    nodes, meshes, textures = list(scene.nodes), list(scene.meshes), list(scene.textures)
    bones = {
        n.name.removeprefix("CC_Base_"): np.array(list(n.node_to_world.c3)) * [-1, 1, -1]
        for n in nodes
        if n.bone
    }
    glb.joints = {"Torso": stand(bones["Hip"])}
    for side in ("L_", "R_"):
        for joint, bone in (("Thigh", "Thigh"), ("Knee", "Calf"), ("Calf", "Calf"), ("Foot", "Foot")):
            glb.joints[side + joint] = stand(bones[side + bone])
    for mesh in meshes:
        if mesh.name not in ("CC_Base_Body", "Bra", "Underwear_Bottoms"):
            continue
        raw = np.array([list(v) for v in mesh.vertices])[:, [0, 2, 1]] * [-1, 1, 1]
        garment = mesh.name != "CC_Base_Body"
        clusters = read_clusters(mesh)
        weights = skin_weights(clusters, len(raw))
        points = stand(raw) if garment else pose(raw, bones, clusters)
        indices = np.array(list(mesh.vertex_indices))
        mapping = mesh.vertex_uv
        uv = np.array([list(v) for v in mapping.values])[list(mapping.indices)]
        uv[:, 1] = 1 - uv[:, 1]
        groups = defaultdict(list)
        materials = list(mesh.materials)
        slots = list(mesh.face_material)
        if not garment:
            # Reading ufbx objects twice crashes, so the second hand uses these copies.
            glb.source = dict(
                bones=bones, raw=raw, clusters=clusters, indices=indices, uv=uv.copy(), slots=slots,
                names=[m.name for m in materials],
                faces=[(f.index_begin, f.num_indices) for f in mesh.faces],
            )
        for i, face in enumerate(mesh.faces):
            start = face.index_begin
            corners = np.arange(start, start + face.num_indices)
            x, y, z = raw[indices[corners]].mean(0)
            slot = slots[i]
            name = materials[slot].name
            right = x > 32 and y > 100
            if not garment and (name in ("Std_Skin_Head", "Std_Eyelash") or y > 143):
                continue
            if not garment and x > 15 and y > 102 and not right:
                continue
            left = not garment and x < -15 and y > 102
            group = groups["RightHand" if right else "LeftArm" if left else "Body", name]
            uv[corners, 0] -= np.floor(uv[corners, 0].mean())
            for j in range(1, len(corners) - 1):
                group.extend((start, start + j, start + j + 1))
        if not garment:
            right = (raw[:,0] > 61) & (points[:,1] < 3.1)
            center = points[right].copy()
            center[:,0],center[:,2] = 0,-6.82 - 0.32*center[:,1]
            gun = next(v[ids,:3].reshape(-1,3,3)*100 for name,_,v,ids in glb.parts if name=="G2")
            points[right] = clear_surface(points[right],center,gun,3.35,0.10)
            x,y,z = points[right].T
            edge = smooth((x+0.12)/0.88)*smooth((2.35-x)/0.7)*smooth((z+6.6+0.32*y)/1.2)
            points[right] += edge[:,None]*[0.30,0,0.19]
        normals = np.zeros_like(points)
        for corners in groups.values():
            triangles = indices[corners].reshape(-1, 3)
            a, b, c = points[triangles].transpose(1, 0, 2)
            np.add.at(normals, triangles, np.cross(b - a, c - a)[:, None, :])
        normals = unit(normals)
        if garment:
            # Offset the fabric radially, including its inward-facing hem.
            axis = np.zeros_like(points)
            axis[:, 1] = points[:, 1]
            axis[:, 2] = 25 if mesh.name == "Underwear_Bottoms" else 30
            points += unit(points - axis) * 0.31
        if mesh.name == "Underwear_Bottoms":
            points[:, 2] -= 0.58 * smooth((-raw[:, 2] - 2) / 4)
        for (group, name), corners in groups.items():
            print(group, name, len(corners) // 3)
            if name not in material_ids:
                tex = next(t for t in textures if t.name == name + "_Diffuse")
                img = Image.open(BytesIO(tex.content))
                size = {"Std_Skin_Arm": 1024, "Std_Nails": 256}.get(name, 512)
                pbr = dict(
                    baseColorTexture=glb.texture(img, size), metallicFactor=0, roughnessFactor=0.8
                )
                material_ids[name] = glb.add(
                    "materials", name=name, pbrMetallicRoughness=pbr, doubleSided=garment
                )
            ids = indices[corners]
            geometry = (points[ids] / 100, normals[ids], uv[corners], weights[ids])
            if name in ("Std_Skin_Arm", "Std_Nails", "Bra", "Underwear_Bottoms"):
                geometry = refine(*geometry)
            if group=="RightHand":
                # Refined edges also need clearance at the corners of the grip.
                pos, normals_out, texcoords, _ = geometry
                v = pos*100
                active = (v[:,1]<3.10) & (v[:,2]<-2.2)
                center = v[active].copy()
                center[:,0], center[:,2] = 0, -6.82 - 0.32*center[:,1]
                v[active] = clear_surface(v[active], center, gun, 3.35, 0.075)
                geometry = (v / 100, normals_out, texcoords)
            glb.primitive(group, material_ids[name], *geometry[: 3 if group == "RightHand" else 4])

    return scene, nodes, meshes, textures


def pistol(glb, source, textures):
    def load(suffix):
        return Image.open(textures / ("G2-Combat_" + suffix + ".png"))

    metal = load("MetallicSmoothness")
    packed = Image.merge(
        "RGB",
        (
            Image.new("L", metal.size, 255),
            ImageOps.invert(metal.getchannel("A")),
            metal.getchannel("R"),
        ),
    )
    pbr = dict(
        baseColorTexture=glb.texture(load("AlbedoTransparency"), 1536),
        metallicRoughnessTexture=glb.texture(packed, 1024),
        metallicFactor=0.55,
    )
    mat = glb.add(
        "materials",
        name="G2-Combat",
        pbrMetallicRoughness=pbr,
        normalTexture=glb.texture(load("Normal"), 1024),
    )
    data = defaultdict(list)
    faces = defaultdict(list)
    for line in source.read_text().splitlines():
        if not line.strip():
            continue
        tag, *values = line.split()
        if tag in ("v", "vn", "vt"):
            data[tag].append([float(v) for v in values])
        elif tag == "o":
            obj = values[0].split("_")[0]
        elif tag == "f" and obj != "bullet":
            for j in range(1, len(values) - 1):
                for corner in (values[0], values[j], values[j + 1]):
                    faces["Slide" if obj == "slide" else "G2"].append(
                        [int(k) - 1 for k in corner.split("/")]
                    )
    for name, corners in faces.items():
        v, vt, vn = np.array(corners).T
        pos = np.array(data["v"])[v] * [-1, 1, -1] + [0, 0.004, -0.132]
        normal = np.array(data["vn"])[vn] * [-1, 1, -1]
        uv = np.array(data["vt"])[vt] * [1, -1] + [0, 1]
        glb.primitive(name, mat, pos, unit(normal), uv)


# Loose cartridges and the unfolded bipod with its screws are left out.
RIFLE_SKIP = [
    "Cylinder.044_low.002", "Cylinder.011_low.001", "Cylinder.043_low", "Cylinder.038_low", "Cylinder.034_low",
    "Cylinder.008_low", "Cube.003_low", *(f"Cylinder.0{n}_low" for n in range(22, 30)),
]
# Rifle origin in the space of the right hand: the trigger meets the index finger.
RIFLE_AT = np.array([0.0, -0.108, -0.348])


def rifle(glb, source, textures):
    data, faces = defaultdict(list), defaultdict(list)
    skip = False
    for line in source.read_text().splitlines():
        tag, *values = line.split() or [""]
        if tag in ("v", "vn", "vt"):
            data[tag].append([float(v) for v in values[:3]])
        elif tag in ("g", "o"):
            skip = any(values[0].startswith(name) for name in RIFLE_SKIP)
        elif tag == "usemtl":
            material = values[0]
        elif tag == "f" and not skip:
            for j in range(1, len(values) - 1):
                faces[material].extend([int(k) - 1 for k in c.split("/")] for c in (values[0], values[j], values[j + 1]))
    for name, corners in faces.items():
        def load(suffix, mode):
            return Image.open(textures / f"LP_{name}_{suffix}.png").convert(mode)

        rough = load("Roughness", "L")
        packed = Image.merge("RGB", (load("AO", "L"), rough, load("Metallic", "L")))
        mat = glb.add(
            "materials",
            name="Rifle " + name,
            pbrMetallicRoughness=dict(
                baseColorTexture=glb.texture(load("BaseColor", "RGB"), 1024),
                metallicRoughnessTexture=glb.texture(packed, 1024),
                metallicFactor=0.8,
            ),
            normalTexture=glb.texture(load("Normal", "RGB"), 1024),
        )
        v, vt, vn = np.array(corners).T
        pos = np.array(data["v"])[v] * [-1, 1, -1] + RIFLE_AT
        normal = np.array(data["vn"])[vn] * [-1, 1, -1]
        uv = np.array(data["vt"])[vt][:, :2] * [1, -1] + [0, 1]
        print("Rifle", name, len(corners) // 3)
        glb.primitive("Rifle", mat, pos, unit(normal), uv)


def close_fingers(transforms, bones, palm, at_wrist, obstacle, fingers):
    """Curl every joint until the phalanx touches the weapon or reaches its natural limit."""
    wrist = bones["R_Hand"]
    axis = unit(palm @ (bones["R_Index1"] - bones["R_Pinky1"]))
    for finger, limits in fingers.items():
        base = "R_" + finger
        at, angle = at_wrist + palm @ (bones[base + "1"] - wrist), 0.0
        for j in range(1, 4):
            bone = bones[base + str(j + 1)] - bones[base + str(j)] if j < 3 else (bones[base + "3"] - bones[base + "2"]) * 0.8
            radius = (0.95, 0.85, 0.75)[j - 1]
            near = obstacle[np.linalg.norm(obstacle - at, axis=1) < 7]
            for step in range(0, limits[j - 1] + 1, 2):
                turn = angle + np.radians(step)
                way = rotation(axis, turn) @ palm @ bone
                # Skip the start of the phalanx, it is placed by the previous joint.
                line = at + np.linspace(0.35, 1, 8)[:, None] * way
                if len(near) and np.linalg.norm(near[:, None] - line, axis=2).min() < radius:
                    break
            angle = turn
            rot = rotation(axis, angle) @ palm
            transforms[base + str(j)] = (bones[base + str(j)], at, rot)
            at = at + rot @ bone


def rifle_pose(bones, hold, obstacle):
    """Place the palm by its middle knuckle, then wrap the fingers around the weapon."""
    wrist = bones["R_Hand"]
    palm = frame(hold["fingers"], hold["index"]) @ frame(
        bones["R_Mid1"] - wrist, bones["R_Index1"] - bones["R_Pinky1"]
    ).T
    at_wrist = np.array(hold["knuckle"]) - palm @ (bones["R_Mid1"] - wrist)
    forearm = bones["R_ForearmTwist01"] - wrist
    fore = bend(palm @ forearm, hold["forearm"]) @ palm
    transforms = {"R_Hand": (wrist, at_wrist, palm)}
    for part in ("ForearmTwist01", "ForearmTwist02", "ElbowShareBone", "UpperarmTwist01", "UpperarmTwist02"):
        transforms["R_" + part] = (wrist, at_wrist, fore)
    close_fingers(transforms, bones, palm, at_wrist, obstacle, hold["curl"])
    paths = dict(hold.get("paths", {}))
    joint = at_wrist + palm @ (bones["R_Thumb1"] - wrist)
    paths["Thumb"] = []
    first, second = (np.linalg.norm(bones[f"R_Thumb{k + 1}"] - bones[f"R_Thumb{k}"]) for k in (1, 2))
    for k, (length, direction) in enumerate(zip((first, second, second * 0.8), hold["thumb"])):
        # Swing from the open direction towards the closed one until the thumb rests on the weapon.
        opened, closed = (unit(np.array(d, dtype=float)) for d in direction)
        near = obstacle[np.linalg.norm(obstacle - joint, axis=1) < 7]
        for t in np.linspace(0, 1, 40):
            way = length * unit(opened + (closed - opened) * t)
            line = joint + np.linspace(0.4, 1, 8)[:, None] * way
            if len(near) and np.linalg.norm(near[:, None] - line, axis=2).min() < (1.05, 0.95, 0.85)[k]:
                break
        joint = joint + way
        paths["Thumb"].append(joint)
    for finger, path in paths.items():
        target = at_wrist + palm @ (bones[f"R_{finger}1"] - wrist)
        finger_chain(transforms, bones, "R_" + finger, palm, target, np.array(path, dtype=float), finger == "Thumb")
    return transforms


def rifle_hand(glb, body, part, hold, obstacle, mirror):
    """Bake the right arm in a rifle pose. Mirrored, it becomes the left one."""
    bones, raw, indices, uv = (body[k] for k in ("bones", "raw", "indices", "uv"))
    uv = uv.copy()
    side = np.array([-1 if mirror else 1, 1, 1])
    transforms = rifle_pose(bones, hold, obstacle * side)
    points, total = np.zeros_like(raw), np.zeros(len(raw))
    for name, ids, weight in body["clusters"]:
        if len(ids) and name in transforms:
            pivot, dest, rot = transforms[name]
            points[ids] += ((raw[ids] - pivot) @ rot.T + dest) * weight[:, None]
            total[ids] += weight
    points /= np.maximum(total[:, None], 1e-8)
    soften_wrist(raw, points, bones, transforms)
    groups = defaultdict(list)
    for i, (start, count) in enumerate(body["faces"]):
        corners = np.arange(start, start + count)
        # Far enough from the shoulder to skip vertices without a pose.
        if raw[indices[corners], 0].min() < 34 or raw[indices[corners], 1].min() < 100 or total[indices[corners]].min() < 0.5:
            continue
        uv[corners, 0] -= np.floor(uv[corners, 0].mean())
        for j in range(1, len(corners) - 1):
            # Mirroring flips the winding.
            order = (corners[0], corners[j + 1], corners[j]) if mirror else (corners[0], corners[j], corners[j + 1])
            groups[body["names"][body["slots"][i]]].extend(order)
    points = points * side
    normals = np.zeros_like(points)
    for corners in groups.values():
        triangles = indices[corners].reshape(-1, 3)
        a, b, c = points[triangles].transpose(1, 0, 2)
        np.add.at(normals, triangles, np.cross(b - a, c - a)[:, None, :])
    normals = unit(normals)
    dummy = np.zeros((len(raw), len(JOINTS)))
    for name, corners in groups.items():
        ids = indices[corners]
        print(part, name, len(corners) // 3)
        # The page reuses the skin materials of the pistol hand by name.
        geometry = refine(points[ids] / 100, normals[ids], uv[corners], dummy[ids])
        glb.primitive(part, glb.add("materials", name=name), *geometry[:3])


# Centimetres in the space of the right hand. The support hand is described as a right
# one and mirrored afterwards. Curl limits are degrees per joint.
TRIGGER_HAND = {
    "fingers": [0.16, 0.08, -1],
    "index": [-0.1, 1, -0.2],
    "knuckle": [2.5, -0.9, -7.2],
    "forearm": [6, -8, 23],
    "curl": {"Mid": (80, 100, 70), "Ring": (80, 100, 70), "Pinky": (80, 100, 70)},
    "paths": {"Index": [(2.1, 1.7, -12.0), (1.5, 1.6, -14.7), (-0.5, 1.5, -15.3)]},
    "thumb": [((-0.5, 0.2, -0.84), (-0.8, 0.0, -0.6)), ((-0.1, 0.0, -1), (0.4, -0.4, -0.82)), ((0.1, -0.2, -0.97), (0.6, -0.5, -0.6))],
}
SUPPORT_HAND = {
    # The wrist stays almost straight: the forearm continues the palm.
    "fingers": [-0.5, 0.2, -0.84],
    "index": [0.75, 0.35, -0.5],
    "knuckle": [-1.2, -3.6, -42.0],
    "forearm": [0.42, -0.42, 0.8],
    "curl": {f: (85, 105, 75) for f in ("Index", "Mid", "Ring", "Pinky")},
    "thumb": [((0.0, 0.6, -0.8), (-0.75, 0.5, -0.45)), ((-0.1, 0.4, -0.9), (-0.7, 0.2, -0.7)), ((-0.1, 0.2, -0.95), (-0.7, -0.1, -0.7))],
}

if __name__ == "__main__":
    folder = Path(sys.argv[1]).expanduser()
    model = Glb()
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["tar", "-xf", folder / "pistol.rar", "-C", tmp], check=True)
        pistol(model, folder / "pistol.obj", Path(tmp) / "texture_Unity5(metallic)")
    gc.disable()
    handles = character(model, folder / "female/unity.Fbx")
    models = Path(__file__).resolve().parents[1] / "src/models"
    model.write(models / "view.glb")
    sniper = Glb()
    with tempfile.TemporaryDirectory() as tmp:
        for name in ("Cheytac.obj.rar", "texture.rar"):
            subprocess.run(["tar", "-xf", folder / name, "-C", tmp, "--exclude", "*4k*"], check=True)
        rifle(sniper, Path(tmp) / "Cheytac.obj/Cheytacnow3.6.obj", Path(tmp) / "texture/texture 2k")
    # Points spread over the rifle surface, centimetres.
    corners = np.concatenate([v[ids, :3].reshape(-1, 3, 3) for name, _, v, ids in sniper.parts if name == "Rifle"]) * 100
    grid = [(i / 8, j / 8) for i in range(9) for j in range(9 - i)]
    surface = np.concatenate([corners[:, 0] + (corners[:, 1] - corners[:, 0]) * i + (corners[:, 2] - corners[:, 0]) * j for i, j in grid])
    rifle_hand(sniper, model.source, "RifleHand", TRIGGER_HAND, surface, False)
    rifle_hand(sniper, model.source, "LeftHand", SUPPORT_HAND, surface, True)
    sniper.write(models / "rifle.glb")
    # ufbx 0.0.5 crashes on native scene teardown on macOS. This standalone
    # converter can release the scene with its process after closing all files.
    sys.stdout.flush()
    os._exit(0)
