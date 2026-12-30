// The tube leans like a weighted ball joint; the liquid is a damped pendulum
// driven by that motion. Units: tube radii, seconds.
const HOLD = { pointer: [6.2, 0.74], drag: [15, 0.95], release: [6.6, 0.30] };
export const MAX_LEAN = 0.24;
export class TubeMotion {
  mode = 'pointer'; target = [0, 0]; lean = [0, 0]; vel = [0, 0]; spin = 0; spinVel = 0; spinTarget = 0;
  slope = [0, 0]; slopeVel = [0, 0]; ripple = 0; rippleVel = 0; left = 0;
  setMode(mode) { this.mode = mode; if (mode === 'release') this.spinTarget = Math.round((this.spin + this.spinVel * 0.25) / (Math.PI * 2)) * Math.PI * 2; }
  step(dt) { this.left += Math.min(dt, 0.05); const h = 1 / 240; while (this.left >= h) { this.left -= h; this.#tick(h); } }
  #tick(h) {
    const [w, z] = HOLD[this.mode];
    for (let i = 0; i < 2; i++) {
      const goal = Math.max(-MAX_LEAN, Math.min(MAX_LEAN, this.target[i])), acc = w * w * (goal - this.lean[i]) - 2 * z * w * this.vel[i];
      this.vel[i] += acc * h; this.lean[i] += this.vel[i] * h;
      const drive = Math.max(-0.55, Math.min(0.55, -acc * 5 / 92));
      this.slopeVel[i] += (9.2 * 9.2 * (drive - this.slope[i]) - 2 * 0.085 * 9.2 * this.slopeVel[i]) * h; this.slope[i] += this.slopeVel[i] * h;
    }
    const push = Math.hypot(...this.slopeVel) * Math.hypot(...this.slope);
    this.rippleVel += (15 * 15 * (push * 0.016 - this.ripple) - 2 * 0.10 * 15 * this.rippleVel) * h; this.ripple += this.rippleVel * h;
    const [sw, sz] = this.mode === 'drag' ? [16, 1] : [4.2, 0.85];
    this.spinVel += (sw * sw * (this.spinTarget - this.spin) - 2 * sz * sw * this.spinVel) * h; this.spin += this.spinVel * h;
  }
}
