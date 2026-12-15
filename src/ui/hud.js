// Minimal HUD: crosshair, stamina bar, interaction prompt, toast, click-to-play overlay.
export class Hud {
  constructor(root) {
    root.innerHTML = `
      <div id="crosshair"></div>
      <div id="vitals"><div class="bar"><i id="stamina"></i></div><span id="mode"></span></div>
      <div id="prompt" hidden><kbd>E</kbd><span></span></div>
      <div id="toast" hidden></div>
      <div id="overlay">
        <div class="card">
          <h1>Emberforge</h1>
          <p class="tag">Kindle a spark. See if it burns.</p>
          <p class="go">Click to play</p>
          <table class="keys">
            <tr><td><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></td><td>Move</td></tr>
            <tr><td><kbd>Shift</kbd></td><td>Sprint (uses stamina)</td></tr>
            <tr><td><kbd>Space</kbd></td><td>Jump</td></tr>
            <tr><td><kbd>E</kbd></td><td>Interact</td></tr>
            <tr><td><kbd>Click</kbd></td><td>Use the selected slot</td></tr>
            <tr><td><kbd>F</kbd> hold</td><td>Open the wheel, release to pick</td></tr>
            <tr><td><kbd>1</kbd>-<kbd>8</kbd></td><td>Pick a slot (or scroll)</td></tr>
            <tr><td><kbd>I</kbd></td><td>Pack, crafting, wheel setup</td></tr>
            <tr><td><kbd>V</kbd></td><td>Change camera</td></tr>
            <tr><td><kbd>Tab</kbd></td><td>Tuning panel</td></tr>
            <tr><td><kbd>Esc</kbd></td><td>Release mouse</td></tr>
          </table>
        </div>
      </div>
      <div id="stats"></div>`;
    this.el = (id) => root.querySelector('#' + id);
    this.stamina = this.el('stamina');
    this.mode = this.el('mode');
    this.prompt = this.el('prompt');
    this.toastEl = this.el('toast');
    this.overlay = this.el('overlay');
    this.stats = this.el('stats');
    this.toastTimer = 0;
  }

  setStamina(frac) {
    this.stamina.style.width = (frac * 100).toFixed(1) + '%';
    this.stamina.classList.toggle('low', frac < 0.2);
  }
  setMode(name) {
    document.body.classList.toggle('camera-other', name !== 'first');
    this.mode.textContent = { first: 'First person', third: 'Third person', top: 'Top-down' }[name] ?? name;
  }
  setPrompt(text) {
    this.prompt.hidden = !text;
    if (text) this.prompt.querySelector('span').textContent = text;
  }
  toast(text, ms = 2600) {
    this.toastEl.textContent = text;
    this.toastEl.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.toastEl.hidden = true; }, ms);
  }
  showOverlay(show) { this.overlay.hidden = !show; }
  setStats(text) { this.stats.textContent = text; }
}
