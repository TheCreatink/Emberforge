// The Forge: turns primitive-model JSON (see grimoire/armoury) into flat-shaded meshes.
import * as THREE from '../../vendor/three.module.js';

const makers = {
  box: (s) => new THREE.BoxGeometry(s[0], s[1], s[2]),
  sphere: (s) => new THREE.SphereGeometry(s[0], s[1] ?? 8, s[2] ?? 6),
  cylinder: (s) => new THREE.CylinderGeometry(s[0], s[1], s[2], s[3] ?? 8),
  cone: (s) => new THREE.ConeGeometry(s[0], s[1], s[2] ?? 8),
  icosahedron: (s) => new THREE.IcosahedronGeometry(s[0], s[1] ?? 0),
  torus: (s) => new THREE.TorusGeometry(s[0], s[1], s[2] ?? 6, s[3] ?? 12),
};

export function resolveColor(value, palette) {
  const hex = palette[value] ?? value;
  return new THREE.Color(hex);
}

// Bake one part into a non-indexed geometry with a per-vertex colour.
function bakePart(part, palette) {
  const make = makers[part.shape];
  if (!make) throw new Error(`Forge: unknown shape "${part.shape}"`);
  let geo = make(part.size ?? [1, 1, 1]);
  if (geo.index) geo = geo.toNonIndexed();
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...(part.pos ?? [0, 0, 0])),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...(part.rot ?? [0, 0, 0]))),
    new THREE.Vector3(...(part.scale ?? [1, 1, 1])),
  );
  geo.applyMatrix4(m);
  const c = resolveColor(part.color ?? '#cccccc', palette);
  const n = geo.attributes.position.count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(colors, i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.deleteAttribute('uv');
  geo.computeVertexNormals(); // non-indexed => flat normals
  return geo;
}

function merge(geos) {
  if (!geos.length) return null;
  let total = 0;
  for (const g of geos) total += g.attributes.position.count;
  const out = { position: new Float32Array(total * 3), normal: new Float32Array(total * 3), color: new Float32Array(total * 3) };
  let o = 0;
  for (const g of geos) {
    for (const k of Object.keys(out)) out[k].set(g.attributes[k].array, o * 3);
    o += g.attributes.position.count;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  for (const k of Object.keys(out)) merged.setAttribute(k, new THREE.BufferAttribute(out[k], 3));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

const solidMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const glowMaterial = new THREE.MeshBasicMaterial({ vertexColors: true });

/** Build a Group from a model definition. Solid parts and glowing parts become two merged meshes. */
export function buildModel(def, palette) {
  const solid = [], glow = [];
  for (const part of def.parts) (part.emissive ? glow : solid).push(bakePart(part, palette));
  const group = new THREE.Group();
  group.name = def.name ?? 'model';
  const solidGeo = merge(solid);
  if (solidGeo) {
    const mesh = new THREE.Mesh(solidGeo, solidMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  const glowGeo = merge(glow);
  if (glowGeo) group.add(new THREE.Mesh(glowGeo, glowMaterial));
  group.userData.def = def;
  return group;
}

/** The Armoury: loads every model listed in grimoire/armoury/index.json. */
export class Armoury {
  constructor(palette) {
    this.palette = palette;
    this.defs = new Map();
  }
  async load(base = './grimoire/armoury/') {
    const index = await (await fetch(base + 'index.json')).json();
    await Promise.all(index.models.map(async (id) => {
      this.defs.set(id, await (await fetch(`${base}${id}.json`)).json());
    }));
    return this;
  }
  has(id) { return this.defs.has(id); }
  ids() { return [...this.defs.keys()]; }
  /** A fresh Group for one placed copy. */
  build(id) {
    const def = this.defs.get(id);
    if (!def) throw new Error(`Armoury: no model "${id}"`);
    return buildModel(def, this.palette);
  }
  /** One InstancedMesh pair for many copies of a model (used for trees and rocks). */
  buildInstanced(id, matrices) {
    const proto = this.build(id);
    const out = new THREE.Group();
    for (const child of proto.children) {
      const inst = new THREE.InstancedMesh(child.geometry, child.material, matrices.length);
      inst.castShadow = child.castShadow;
      inst.receiveShadow = child.receiveShadow;
      matrices.forEach((m, i) => inst.setMatrixAt(i, m));
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      out.add(inst);
    }
    return out;
  }
}
