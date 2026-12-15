// Emberforge entry point: wires the grimoire, forge, world, player, cameras, HUD and tuning panel together.
import * as THREE from '../vendor/three.module.js';
import { Armoury } from './forge/forge.js';
import { World } from './world/world.js';
import { Player } from './player/player.js';
import { CameraRig } from './player/cameras.js';
import { Input } from './core/input.js';
import { Hud } from './ui/hud.js';
import { buildDebugPanel } from './ui/debug.js';

const params = new URLSearchParams(location.search);
const autostart = params.has('autostart'); // skips the click-to-play overlay (testing, screenshots)

async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  return res.json();
}

async function boot() {
  const [settings, palette] = await Promise.all([loadJSON('./grimoire/settings.json'), loadJSON('./grimoire/palette.json')]);
  if (params.get('camera')) settings.camera.mode = params.get('camera');
  if (params.get('seed')) settings.world.seed = Number(params.get('seed'));
  const armoury = await new Armoury(palette).load('./grimoire/armoury/');

  const canvas = document.getElementById('game');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const camera = new THREE.PerspectiveCamera(settings.camera.fov, 1, 0.1, 700);
  const input = new Input(canvas);
  const hud = new Hud(document.getElementById('hud'));
  const world = new World({ settings, palette, armoury });
  const player = new Player(settings);
  const rig = new CameraRig(camera, settings);
  const avatar = armoury.build('wanderer');
  world.scene.add(avatar);
  player.respawn(world);
  hud.setMode(settings.camera.mode);

  let panelOpen = false, statsOn = params.has('stats');
  const panel = buildDebugPanel({
    settings,
    onRegenerate: () => { world.generate(); player.respawn(world); hud.toast('A new island rises'); },
    onTimeOfDay: () => world.updateTimeOfDay(),
    onFog: (v) => { world.scene.fog.density = v; },
    onRespawn: () => player.respawn(world),
    getStatsVisible: () => statsOn,
    setStatsVisible: (v) => { statsOn = v; if (!v) hud.setStats(''); },
  });

  function setPanel(open) {
    panelOpen = open;
    open ? panel.show() : panel.hide();
    input.enabled = !open;
    if (open) input.unlock(); else if (!autostart) input.lock();
    hud.showOverlay(!open && !input.locked && !autostart);
  }

  addEventListener('keydown', (e) => {
    if (e.code === 'Tab') { e.preventDefault(); setPanel(!panelOpen); }
  });
  hud.overlay.addEventListener('click', () => { input.lock(); if (!autostart) hud.showOverlay(false); });
  canvas.addEventListener('click', () => { if (!input.locked && !panelOpen) input.lock(); });
  input.onLockChange = (locked) => { if (!panelOpen) hud.showOverlay(!locked && !autostart); };
  if (autostart) hud.showOverlay(false);

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  // Interaction: nearest point of interest within reach
  function nearestPoi() {
    let best = null, bd = Infinity;
    for (const poi of world.pois) {
      const d = poi.pos.distanceTo(player.pos);
      if (d < poi.radius && d < bd) { best = poi; bd = d; }
    }
    return best;
  }
  const interactions = {
    'ember-shrine': () => { player.stamina = settings.player.maxStamina; hud.toast('The shrine glows. Stamina restored.'); },
    'ruin': () => hud.toast('Panels hum on the roof and the lamps are lit. Someone still tends this place.'),
    'hamlet': () => hud.toast('Smoke curls from a campfire, but nobody is home. A door on the far cottage is open.'),
    'watchtower': () => hud.toast('Its door is barred from the inside. Something here needs a key.'),
  };

  let last = performance.now(), time = 0, frames = 0, fpsClock = 0, fps = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now; time += dt;

    if (input.wasPressed('KeyV')) { hud.setMode(rig.cycle()); }
    player.update(dt, input, world, rig.mode);
    const poi = nearestPoi();
    hud.setPrompt(poi && input.enabled ? poi.prompt : '');
    if (poi && input.wasPressed('KeyE')) interactions[poi.id]?.();

    world.update(time);
    world.followSun(player.pos);
    rig.update(dt, player, input, world, avatar);
    hud.setStamina(player.stamina / settings.player.maxStamina);

    renderer.render(world.scene, camera);
    input.endFrame();

    frames++; fpsClock += dt;
    if (fpsClock >= 0.5) {
      fps = Math.round(frames / fpsClock); frames = 0; fpsClock = 0;
      if (statsOn) hud.setStats(`${fps} fps\n${renderer.info.render.triangles.toLocaleString()} triangles\n${renderer.info.render.calls} draw calls\nx ${player.pos.x.toFixed(1)}  y ${player.pos.y.toFixed(1)}  z ${player.pos.z.toFixed(1)}`);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Handy for tinkering in the browser console, and used by tests.
  window.emberforge = { settings, palette, armoury, world, player, rig, camera, renderer, input, hud };
  document.getElementById('loading')?.remove();
}

boot().catch((err) => {
  console.error(err);
  const el = document.getElementById('loading');
  if (el) el.innerHTML = `<b>Emberforge could not start.</b><br>${String(err.message ?? err)}<br><small>Serve this folder over http (for example <code>npx serve</code>) instead of opening the file directly.</small>`;
});
