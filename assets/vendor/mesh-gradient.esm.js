var x = Object.defineProperty;
var C = (h, t, e) => t in h ? x(h, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : h[t] = e;
var a = (h, t, e) => C(h, typeof t != "symbol" ? t + "" : t, e);
class p {
  constructor(t, e = {}) {
    a(this, "canvas");
    a(this, "ctx");
    a(this, "offscreenCanvas");
    a(this, "offscreenCtx");
    a(this, "maxFPS", 30);
    a(this, "backgroundColor");
    a(this, "colors");
    a(this, "points");
    a(this, "radius");
    a(this, "blurAmount");
    a(this, "noiseIntensity");
    a(this, "animationFrame", null);
    a(this, "lastFrameTime", performance.now());
    a(this, "speed");
    a(this, "morphSpeed");
    a(this, "isStatic");
    a(this, "isPaused", !1);
    this.canvas = t, this.ctx = t.getContext("2d"), this.offscreenCanvas = new OffscreenCanvas(window.innerWidth, window.innerHeight), this.offscreenCtx = this.offscreenCanvas.getContext("2d", { willReadFrequently: !0 }), this.backgroundColor = e.backgroundColor ?? "#222222", this.colors = e.colors ?? ["#1034a6", "#7851a9", "#191970"], this.points = [], this.radius = e.radius ?? 1e3, this.blurAmount = e.blurAmount ?? 100, this.noiseIntensity = e.noiseIntensity ?? 10, this.speed = e.speed ?? 10, this.morphSpeed = e.morphSpeed ?? 0.02, this.isStatic = e.isStatic ?? !1, this.init(e.density ?? 5), this.isStatic ? this.renderStaticImage() : requestAnimationFrame(() => this.animate()), window.addEventListener("resize", () => this.resize());
  }
  /**
   * Initialize the canvas and points
   * @param density 
   */
  init(t) {
    t > 20 && (t = 20), this.canvas.width = window.innerWidth, this.canvas.height = window.innerHeight, this.offscreenCanvas.width = this.canvas.width, this.offscreenCanvas.height = this.canvas.height;
    for (let e = 0; e < t; e++)
      this.points.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        dx: (Math.random() - 0.5) * this.speed,
        dy: (Math.random() - 0.5) * this.speed,
        color: this.colors[e % this.colors.length]
      });
  }
  /**
   * Animate the points
   */
  animate() {
    if (this.isPaused) return;
    const t = performance.now();
    if (t - this.lastFrameTime < 1e3 / this.maxFPS) {
      this.animationFrame = requestAnimationFrame(() => this.animate());
      return;
    }
    this.lastFrameTime = t, this.updatePoints() && (this.morphColors(), this.offscreenCtx.fillStyle = this.backgroundColor, this.offscreenCtx.fillRect(0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height), this.offscreenCtx.filter = `blur(${this.blurAmount}px)`, this.drawGradients(), this.offscreenCtx.filter = "none", this.noiseIntensity > 0 && this.addNoise(this.offscreenCtx), this.ctx.drawImage(this.offscreenCanvas, 0, 0)), this.animationFrame = requestAnimationFrame(() => this.animate());
  }
  /**
   * Render the static image
   */
  renderStaticImage() {
    this.offscreenCtx.fillStyle = this.backgroundColor, this.offscreenCtx.fillRect(0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height), this.offscreenCtx.filter = `blur(${this.blurAmount}px)`, this.drawGradients(), this.offscreenCtx.filter = "none", this.noiseIntensity > 0 && this.addNoise(this.offscreenCtx), this.ctx.drawImage(this.offscreenCanvas, 0, 0);
  }
  /**
   * Draw the gradients
   */
  drawGradients() {
    this.points.forEach((t) => {
      const e = this.offscreenCtx.createRadialGradient(
        t.x,
        t.y,
        0,
        t.x,
        t.y,
        this.radius
      );
      e.addColorStop(0, t.color), e.addColorStop(1, "rgba(0, 0, 0, 0)"), this.offscreenCtx.fillStyle = e, this.offscreenCtx.beginPath(), this.offscreenCtx.arc(t.x, t.y, this.radius, 0, Math.PI * 2), this.offscreenCtx.fill();
    });
  }
  /**
   * Update the points
   * @returns true if the points have moved
   */
  updatePoints() {
    let t = !1;
    return this.points.forEach((e) => {
      const s = e.x, i = e.y;
      e.x += e.dx, e.y += e.dy, (e.x !== s || e.y !== i) && (t = !0), (e.x <= 0 || e.x >= this.canvas.width) && (e.dx *= -1), (e.y <= 0 || e.y >= this.canvas.height) && (e.dy *= -1);
    }), t;
  }
  /**
   * Morph the colors
   */
  morphColors() {
    this.points.forEach((t) => {
      const e = Math.floor(Math.random() * this.colors.length);
      t.color = this.interpolateColor(t.color, this.colors[e], this.morphSpeed);
    });
  }
  /**
   * Interpolate the colors
   * @param color1 
   * @param color2 
   * @param factor 
   * @returns the interpolated color
   */
  interpolateColor(t, e, s) {
    const i = this.hexToRgb(t), n = this.hexToRgb(e);
    if (!i || !n) return t;
    const c = Math.round(i.r + (n.r - i.r) * s), d = Math.round(i.g + (n.g - i.g) * s), r = Math.round(i.b + (n.b - i.b) * s);
    return `rgb(${c}, ${d}, ${r})`;
  }
  /**
   * Convert a hex color to an RGB object
   * @param hex 
   * @returns the RGB object
   */
  hexToRgb(t) {
    let e = t.replace(/^#/, "");
    e.length === 3 && (e = e.split("").map((i) => i + i).join(""));
    const s = /^([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(e);
    return s ? { r: parseInt(s[1], 16), g: parseInt(s[2], 16), b: parseInt(s[3], 16) } : null;
  }
  /**
   * Add noise to a given canvas context
   * @param ctx CanvasRenderingContext2D where noise should be applied
   */
  addNoise(t) {
    const e = t.getImageData(0, 0, this.canvas.width, this.canvas.height), s = e.data;
    for (let i = 0; i < s.length; i += 4) {
      const n = (Math.random() - 0.5) * this.noiseIntensity;
      s[i] += n, s[i + 1] += n, s[i + 2] += n;
    }
    t.putImageData(e, 0, 0);
  }
  /**
   * Resize the canvas
   */
  resize() {
    this.canvas.width = window.innerWidth, this.canvas.height = window.innerHeight;
  }
  /**
   * Pause the animation
   */
  pause() {
    this.isStatic || (this.isPaused = !0, this.animationFrame && (cancelAnimationFrame(this.animationFrame), this.animationFrame = null));
  }
  /**
   * Resume the animation
   */
  resume() {
    this.isStatic || this.isPaused && (this.isPaused = !1, this.animate());
  }
  /**
   * Update the background color
   * @param color New background color (hex format)
   */
  setBackgroundColor(t) {
    if (!/^#([0-9A-F]{3}){1,2}$/i.test(t)) {
      console.warn("Invalid background color. Must be a hex value.");
      return;
    }
    this.backgroundColor = t;
  }
  /**
   * Set the colors
   * @param newColors 
   */
  setColors(t) {
    const e = t.map((s) => s.trim()).filter((s) => /^#([0-9A-F]{3}){1,2}$/i.test(s));
    if (e.length === 0) {
      console.warn("No valid colors provided. Colors remain unchanged.");
      return;
    }
    this.colors = e, this.points.forEach((s, i) => {
      s.color = this.colors[i % this.colors.length];
    });
  }
  /**
   * Update the density (number of gradient points)
   * @param density New density value (positive integer)
   */
  setDensity(t) {
    if (t <= 0 || !Number.isInteger(t)) {
      console.warn("Density must be a positive integer.");
      return;
    }
    t > 20 && (console.warn("Density is limited to a maximum of 20 points."), t = 20), this.pause();
    const e = this.points.length;
    if (t > e)
      for (let s = e; s < t; s++)
        this.points.push({
          x: Math.random() * this.canvas.width,
          y: Math.random() * this.canvas.height,
          dx: (Math.random() - 0.5) * this.speed,
          dy: (Math.random() - 0.5) * this.speed,
          color: this.colors[s % this.colors.length]
        });
    else {
      const s = setInterval(() => {
        this.points.length > t ? this.points.pop() : (clearInterval(s), this.resume());
      }, 5);
      return;
    }
    this.resume();
  }
  /**
   * Update the radius of gradient points
   * @param radius New radius value (positive number)
   */
  setRadius(t) {
    if (t < 0) {
      console.warn("Radius must be a positive number.");
      return;
    }
    this.radius = t;
  }
  /**
   * Update the blur effect amount
   * @param blurAmount New blur amount (positive number)
   */
  setBlurAmount(t) {
    if (t < 0) {
      console.warn("Blur amount must be a positive number.");
      return;
    }
    this.blurAmount = t;
  }
  /**
   * Update the speed of gradient points movement
   * @param speed New speed value (positive number)
   */
  setSpeed(t) {
    if (t < 0) {
      console.warn("Speed must be a positive number.");
      return;
    }
    this.speed = t, this.points.forEach((e) => {
      e.dx = (Math.random() - 0.5) * this.speed, e.dy = (Math.random() - 0.5) * this.speed;
    });
  }
  /**
   * Update the noise intensity
   * @param noiseIntensity New noise intensity value (0-255)
   */
  setNoiseIntensity(t) {
    if (t < 0 || t > 255) {
      console.warn("Noise intensity must be between 0 and 255.");
      return;
    }
    this.noiseIntensity = t;
  }
  /**
   * Set the morph speed
   * @param speed 
   */
  setMorphSpeed(t) {
    this.morphSpeed = Math.max(0, Math.min(1, t));
  }
  /**
   * Export the image
   * @param format 
   * @param quality 
   * @param width 
   * @param height 
   */
  exportImage(t = "png", e = 1, s, i) {
    if (!["png", "jpeg"].includes(t)) {
      console.warn("Invalid format. Only 'png' or 'jpeg' are supported.");
      return;
    }
    const n = s ?? this.canvas.width, c = i ?? this.canvas.height, d = document.createElement("canvas");
    d.width = n, d.height = c;
    const r = d.getContext("2d", { willReadFrequently: !0 });
    if (!r) {
      console.error("exportImage: Could not get canvas context.");
      return;
    }
    r.fillStyle = this.backgroundColor, r.fillRect(0, 0, n, c), this.points.forEach((o) => {
      const f = n / this.canvas.width, u = c / this.canvas.height, m = r.createRadialGradient(
        o.x * f,
        o.y * u,
        0,
        o.x * f,
        o.y * u,
        this.radius * f
      );
      m.addColorStop(0, o.color), m.addColorStop(1, "rgba(0, 0, 0, 0)"), r.fillStyle = m, r.beginPath(), r.arc(o.x * f, o.y * u, this.radius * f, 0, Math.PI * 2), r.fill();
    }), this.noiseIntensity > 0 && this.addNoise(r);
    const g = d.toDataURL(`image/${t}`, e), l = document.createElement("a");
    l.href = g, l.download = `mesh-gradient-${n}x${c}.${t}`, document.body.appendChild(l), l.click(), document.body.removeChild(l);
  }
}
export {
  p as MeshGradient
};
