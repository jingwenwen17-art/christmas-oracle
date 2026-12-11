// Time-based gesture recognition keeps behavior consistent across camera frame rates.
class GestureController {
  static profiles = [
    { name: '标准', range: .58, pinch: .40, release: .60, wave: .12, tau: 44 },
    { name: '高', range: .44, pinch: .48, release: .66, wave: .085, tau: 30 },
    { name: '很高', range: .36, pinch: .55, release: .73, wave: .065, tau: 22 }
  ];

  constructor(level = 1) {
    this.level = level;
    this.reset();
  }

  reset() {
    this.lastSeen = -Infinity;
    this.lastTime = null;
    this.smoothX = null;
    this.smoothY = null;
    this.held = true;
    this.pinchSince = null;
    this.openSince = null;
    this.cooldown = -Infinity;
    this.waveCooldown = -Infinity;
    this.trail = [];
    this.mode = null;
  }

  update(points, time, mode, width = 640, height = 480) {
    const config = GestureController.profiles[this.level];
    const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
    if (!points || points.length !== 21 || points.some(p => !Number.isFinite(p.x) || !Number.isFinite(p.y))) {
      this.pinchSince = this.openSince = null;
      if (time - this.lastSeen > 220) {
        this.smoothX = this.smoothY = null;
        this.held = true;
        this.trail = [];
      }
      return { tracking: time - this.lastSeen <= 220 ? 'brief-loss' : 'missing' };
    }

    const fresh = time - this.lastSeen > 220;
    if (fresh) {
      this.held = true;
      this.pinchSince = this.openSince = null;
      this.smoothX = this.smoothY = null;
      this.trail = [];
    }
    const dt = this.lastTime === null ? 33 : clamp(time - this.lastTime, 1, 100);
    this.lastSeen = this.lastTime = time;
    if (mode !== this.mode) {
      this.mode = mode;
      this.trail = [];
      this.pinchSince = null;
    }

    const distance = (a, b) => Math.hypot((points[a].x - points[b].x) * width, (points[a].y - points[b].y) * height);
    const scale = Math.max(distance(5, 17), distance(0, 9) * .85, 1);
    const ratio = distance(4, 8) / scale;
    const palmX = (points[5].x + points[9].x + points[17].x) / 3;
    const palmY = (points[5].y + points[9].y + points[17].y) / 3;
    const rawX = clamp(.5 + (.5 - palmX) / config.range);
    const rawY = clamp(.5 + (palmY - .5) / .65);
    const delta = this.smoothX === null ? 0 : Math.abs(rawX - this.smoothX);
    const tau = config.tau / (1 + Math.min(3, delta * 22));
    const alpha = 1 - Math.exp(-dt / tau);
    this.smoothX = this.smoothX === null ? rawX : this.smoothX + alpha * (rawX - this.smoothX);
    this.smoothY = this.smoothY === null ? rawY : this.smoothY + alpha * (rawY - this.smoothY);

    let pinch = false;
    if (ratio >= config.release) {
      this.pinchSince = null;
      this.openSince ??= time;
      if (time - this.openSince >= 18) this.held = false;
    } else {
      this.openSince = null;
      if (ratio <= config.pinch && !this.held) {
        this.pinchSince ??= time;
        // A short confirmation rejects a one-frame spike without adding a long dwell.
        // A pinch begun during cooldown can still fire when cooldown ends.
        if (time - this.pinchSince >= 22 && time >= this.cooldown) {
          pinch = true;
          this.held = true;
          this.cooldown = time + 180;
          this.pinchSince = null;
        }
      } else {
        this.pinchSince = null;
      }
    }

    const fingersOpen = [8, 12, 16, 20].filter(i => distance(i, 0) > distance(i - 2, 0) * 1.08).length;
    let wave = false;
    if ((mode === 'home' || mode === 'wish') && fingersOpen >= 2 && ratio >= config.release && time >= this.waveCooldown) {
      this.trail = this.trail.filter(sample => time - sample.time <= 460);
      this.trail.push({ time, x: palmX });
      wave = this.trail.some(sample => time - sample.time >= 60 && Math.abs(palmX - sample.x) >= config.wave);
      if (wave) {
        this.waveCooldown = time + 650;
        this.trail = [];
      }
    } else {
      this.trail = [];
    }

    return {
      tracking: 'tracked', x: this.smoothX, y: this.smoothY,
      pinch, wave, held: this.held,
      progress: clamp((config.release - ratio) / (config.release - config.pinch))
    };
  }
}
