// Builds a whole playable island: terrain, sky, light, props, landmarks, colliders.
import * as THREE from '../../vendor/three.module.js';
import { Terrain } from './terrain.js';
import { mulberry32, smoothstep } from '../core/noise.js';

const skyVert = `
varying vec3 vDir;
void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const skyFrag = `
uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunColor;
varying vec3 vDir;
void main(){
  float h = clamp(vDir.y, 0.0, 1.0);
  vec3 col = mix(horizon, top, pow(h, 0.55));
  float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
  col += sunColor * (pow(s, 600.0) * 1.4 + pow(s, 12.0) * 0.18);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class World {
  constructor({ settings, palette, armoury }) {
    this.settings = settings;
    this.palette = palette;
    this.armoury = armoury;
    this.scene = new THREE.Scene();
    this.colliders = [];
    this.pois = [];
    this.animated = [];
    this.buildSky();
    this.buildLights();
    this.generate();
  }

  buildSky() {
    const P = this.palette;
    this.skyUniforms = {
      top: { value: new THREE.Color(P.skyTop) },
      horizon: { value: new THREE.Color(P.skyHorizon) },
      sunDir: { value: new THREE.Vector3(0.4, 0.6, 0.3) },
      sunColor: { value: new THREE.Color(P.sun) },
    };
    this.sky = new THREE.Mesh(
      new THREE.SphereGeometry(500, 24, 12),
      new THREE.ShaderMaterial({ vertexShader: skyVert, fragmentShader: skyFrag, uniforms: this.skyUniforms, side: THREE.BackSide, depthWrite: false, fog: false }),
    );
    this.sky.renderOrder = -1;
    this.scene.add(this.sky);
    this.scene.fog = new THREE.FogExp2(P.fog, this.settings.world.fogDensity);
  }

  buildLights() {
    const P = this.palette;
    this.hemi = new THREE.HemisphereLight(P.ambientSky, P.ambientGround, 1.1);
    this.sun = new THREE.DirectionalLight(P.sun, 2.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.near = 1; sc.far = 160; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45;
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.4;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.updateTimeOfDay();
  }

  /** timeOfDay 0..1 : 0 dawn, 0.5 noon, 1 dusk. */
  updateTimeOfDay() {
    const t = this.settings.world.timeOfDay;
    const ang = Math.PI * (0.06 + t * 0.88);
    this.sunDir = new THREE.Vector3(Math.cos(ang) * 0.8, Math.sin(ang), 0.35).normalize();
    this.skyUniforms.sunDir.value.copy(this.sunDir);
    const warm = 1 - smoothstep(0.0, 0.5, Math.sin(ang));
    const P = this.palette;
    const horizon = new THREE.Color(P.skyHorizon).lerp(new THREE.Color('#ff9560'), warm * 0.7);
    this.skyUniforms.horizon.value.copy(horizon);
    this.scene.fog.color.copy(horizon).lerp(new THREE.Color(P.fog), 0.3);
    this.sun.color.set(P.sun).lerp(new THREE.Color('#ff8a4a'), warm * 0.8);
    this.sun.intensity = 0.4 + 2.2 * smoothstep(0.0, 0.35, Math.sin(ang));
    this.hemi.intensity = 0.9 + 0.55 * smoothstep(0.0, 0.4, Math.sin(ang));
  }

  /** Keep the shadow box around a point (the player). */
  followSun(p) {
    this.sun.target.position.copy(p);
    this.sun.position.copy(p).addScaledVector(this.sunDir, 80);
    this.sky.position.copy(p);
  }

  generate() {
    if (this.terrainGroup) { this.scene.remove(this.terrainGroup); this.terrain.dispose(); }
    for (const g of this.propGroups ?? []) this.scene.remove(g);
    this.propGroups = [];
    this.colliders.length = 0;
    this.pois.length = 0;
    this.animated.length = 0;
    this.grid = new Map();

    const w = this.settings.world;
    this.scene.fog.density = w.fogDensity;
    this.terrain = new Terrain(w, this.palette);
    this.terrainGroup = this.terrain.group;
    this.scene.add(this.terrainGroup);
    this.updateTimeOfDay();

    const rand = mulberry32(w.seed * 31 + 5);
    this.spawn = this.findSpawn();
    this.placeLandmarks(rand);
    this.placeNature(rand);
  }

  findSpawn() {
    const t = this.terrain, wl = this.settings.world.waterLevel;
    for (let r = 0; r < 90; r += 2)
      for (let a = 0; a < Math.PI * 2; a += 0.3) {
        const x = Math.cos(a) * r, z = Math.sin(a) * r, h = t.heightAt(x, z);
        if (h > wl + 2 && h < wl + 7 && t.normalAt(x, z).y > 0.96) return new THREE.Vector3(x, h, z);
      }
    return new THREE.Vector3(0, t.heightAt(0, 0), 0);
  }

  addCollider(x, z, r) {
    const c = { x, z, r };
    this.colliders.push(c);
    const key = (Math.floor(x / 8)) + ',' + (Math.floor(z / 8));
    if (!this.grid.has(key)) this.grid.set(key, []);
    this.grid.get(key).push(c);
  }

  nearbyColliders(x, z) {
    const out = [], cx = Math.floor(x / 8), cz = Math.floor(z / 8);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const l = this.grid.get((cx + i) + ',' + (cz + j));
      if (l) out.push(...l);
    }
    return out;
  }

  placeLandmarks(rand) {
    const t = this.terrain, wl = this.settings.world.waterLevel;
    // Ember shrine just ahead of the spawn
    const sx = this.spawn.x + 5, sz = this.spawn.z + 3;
    const shrine = this.armoury.build('ember-shrine');
    shrine.position.set(sx, t.heightAt(sx, sz), sz);
    const light = new THREE.PointLight(this.palette.ember, 9, 14, 1.6);
    light.position.set(0, 1.9, 0);
    shrine.add(light);
    this.addProp(shrine);
    this.addCollider(sx, sz, 1.2);
    this.pois.push({ id: 'ember-shrine', name: 'Ember shrine', pos: shrine.position.clone().setY(shrine.position.y + 1), radius: 3.2, prompt: 'Warm your hands at the shrine' });
    this.animated.push((time) => { light.intensity = 8 + Math.sin(time * 7) * 1.2 + Math.sin(time * 13.3) * 0.7; });

    // Watchtower on the highest reasonable hill
    let best = null;
    for (const p of t.scatter(500, rand, (x, z, h, up) => h > wl + 6 && up > 0.93)) if (!best || p.y > best.y) best = p;
    if (best) {
      const tower = this.armoury.build('watchtower');
      tower.position.set(best.x, best.y - 0.3, best.z);
      tower.rotation.y = rand() * Math.PI * 2;
      tower.scale.setScalar(1.6); // rises above the pine canopy so it reads as a landmark
      this.addProp(tower);
      this.addCollider(best.x, best.z, 3.0);
      this.pois.push({ id: 'watchtower', name: 'Old watchtower', pos: new THREE.Vector3(best.x, best.y + 1.5, best.z), radius: 7, prompt: 'Inspect the watchtower' });
      this.towerSpot = best;
    }
  }

  placeNature(rand) {
    const t = this.terrain, w = this.settings.world, wl = w.waterLevel;
    const treePts = t.scatter(Math.round(900 * w.treeDensity), rand, (x, z, h, up) => h > wl + 1.2 && h < w.heightScale * 0.55 && up > 0.86 && Math.hypot(x - this.spawn.x, z - this.spawn.z) > 6 && !(this.towerSpot && Math.hypot(x - this.towerSpot.x, z - this.towerSpot.z) < 14));
    const rockPts = t.scatter(Math.round(260 * w.rockDensity), rand, (x, z, h, up) => h > wl + 0.4 && up > 0.6 && Math.hypot(x - this.spawn.x, z - this.spawn.z) > 9);
    const q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
    const mats = (pts, scaleMin, scaleVar, tilt) => pts.map((pt) => {
      const k = scaleMin + rand() * scaleVar;
      e.set((rand() - 0.5) * tilt, rand() * Math.PI * 2, (rand() - 0.5) * tilt);
      q.setFromEuler(e);
      s.set(k, k * (0.9 + rand() * 0.3), k);
      p.set(pt.x, pt.y - 0.08, pt.z);
      pt.scale = k;
      return new THREE.Matrix4().compose(p, q, s);
    });
    if (treePts.length) {
      this.addProp(this.armoury.buildInstanced('pine', mats(treePts, 0.8, 0.9, 0.08)));
      for (const pt of treePts) this.addCollider(pt.x, pt.z, 0.35 * pt.scale);
    }
    if (rockPts.length) {
      this.addProp(this.armoury.buildInstanced('rock', mats(rockPts, 0.6, 1.1, 0.5)));
      for (const pt of rockPts) this.addCollider(pt.x, pt.z, 0.8 * pt.scale);
    }
  }

  addProp(obj) {
    this.scene.add(obj);
    this.propGroups.push(obj);
  }

  update(time) {
    for (const fn of this.animated) fn(time);
    if (this.terrain?.water) this.terrain.water.position.y = this.settings.world.waterLevel + Math.sin(time * 0.8) * 0.06;
  }
}
