
/**
 * SNOW PHYSICS ENGINE
 * Version: 3.0.0
 * Automatic UI Collision Detection
 *
 * No HTML classes required.
 * No custom attributes required.
 */

(() => {
  "use strict";

  if (window.SnowPhysics) return;

  const CONFIG = {
    particles: 120,
    maxParticles: 200,

    gravity: 0.045,
    wind: 0.015,
    windVariation: 0.025,

    minSpeed: 0.5,
    maxSpeed: 1.8,

    minSize: 1.5,
    maxSize: 4,

    restitution: 0.65,
    friction: 0.985,

    opacity: 0.85,
    color: "#ffffff",

    collision: true,
    collisionInterval: 150,

    zIndex: 99999,
    pixelRatio: 2
  };

  class SnowPhysicsEngine {
    constructor(options = {}) {
      this.config = { ...CONFIG, ...options };

      this.particles = [];
      this.colliders = [];

      this.width = innerWidth;
      this.height = innerHeight;

      this.canvas = document.createElement("canvas");
      this.canvas.id = "snow-engine-canvas";

      this.ctx = this.canvas.getContext("2d", {
        alpha: true
      });

      this.running = false;
      this.lastTime = 0;
      this.lastScan = 0;

      this.resize = this.resize.bind(this);
      this.animate = this.animate.bind(this);

      this.init();
    }

    init() {
      if (
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) return;

      document.body.appendChild(this.canvas);

      this.canvas.style.zIndex = this.config.zIndex;

      this.resize();

      for (let i = 0; i < this.config.particles; i++) {
        this.particles.push(this.createParticle(true));
      }

      this.bindEvents();
      this.detectUI();
      this.start();
    }

    random(min, max) {
      return Math.random() * (max - min) + min;
    }

    // =================================
    // PARTICLE GENERATOR
    // =================================

    createParticle(initial = false) {
      const size = this.random(
        this.config.minSize,
        this.config.maxSize
      );

      return {
        x: this.random(0, this.width),
        y: initial
          ? this.random(0, this.height)
          : -size * 2,

        radius: size,

        vx: this.random(-0.5, 0.5),
        vy: this.random(
          this.config.minSpeed,
          this.config.maxSpeed
        ),

        rotation: this.random(0, Math.PI * 2),
        rotationSpeed: this.random(-0.025, 0.025),

        opacity: this.random(0.35, 1)
      };
    }

    // =================================
    // AUTOMATIC UI DETECTION
    // =================================

    detectUI() {
      if (!this.config.collision) return;

      const elements = document.querySelectorAll(
        "body *"
      );

      const detected = [];

      const isTransparent = value =>
        !value ||
        value === "transparent" ||
        value === "rgba(0, 0, 0, 0)";

      const semanticElements = new Set([
        "BUTTON",
        "INPUT",
        "SELECT",
        "TEXTAREA",
        "NAV",
        "HEADER",
        "FOOTER",
        "ASIDE",
        "DIALOG",
        "SUMMARY",
        "FIELDSET"
      ]);

      elements.forEach(el => {
        if (
          el === this.canvas ||
          this.canvas.contains(el) ||
          el.closest("#snow-engine-canvas")
        ) return;

        const rect = el.getBoundingClientRect();

        if (
          rect.width < 8 ||
          rect.height < 8 ||
          rect.bottom < 0 ||
          rect.top > this.height ||
          rect.right < 0 ||
          rect.left > this.width
        ) return;

        const style = getComputedStyle(el);

        if (
          style.display === "none" ||
          style.visibility !== "visible" ||
          Number(style.opacity) === 0
        ) return;

        // Detect visually styled UI elements
        const hasBackground =
          !isTransparent(style.backgroundColor);

        const hasBorder = [
          style.borderTopWidth,
          style.borderRightWidth,
          style.borderBottomWidth,
          style.borderLeftWidth
        ].some(width => parseFloat(width) > 0);

        const hasShadow =
          style.boxShadow !== "none";

        const isSemantic =
          semanticElements.has(el.tagName);

        const isPositionedUI = [
          "fixed",
          "sticky"
        ].includes(style.position);

        // Ignore generic layout containers
        // unless they have visible styling.
        const isUI =
          isSemantic ||
          isPositionedUI ||
          hasBackground ||
          hasBorder ||
          hasShadow;

        if (!isUI) return;

        // Avoid full-screen backgrounds
        // and giant layout wrappers.
        const screenArea =
          rect.width * rect.height;

        const viewportArea =
          this.width * this.height;

        if (
          screenArea > viewportArea * 0.85 &&
          !isSemantic
        ) return;

        detected.push({
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom
        });
      });

      this.colliders = detected;
    }

    // =================================
    // COLLISION PHYSICS
    // =================================

    resolveCollision(p) {
      const r = p.radius;

      for (const rect of this.colliders) {
        if (
          p.x + r < rect.left ||
          p.x - r > rect.right ||
          p.y + r < rect.top ||
          p.y - r > rect.bottom
        ) continue;

        const closestX = Math.max(
          rect.left,
          Math.min(p.x, rect.right)
        );

        const closestY = Math.max(
          rect.top,
          Math.min(p.y, rect.bottom)
        );

        let dx = p.x - closestX;
        let dy = p.y - closestY;

        let distance = Math.sqrt(dx * dx + dy * dy);

        let nx, ny, penetration;

        if (distance > 0.0001) {
          nx = dx / distance;
          ny = dy / distance;
          penetration = r - distance;
        } else {
          // Particle is inside the UI rectangle.
          const sides = [
            [p.x - rect.left, -1, 0],
            [rect.right - p.x, 1, 0],
            [p.y - rect.top, 0, -1],
            [rect.bottom - p.y, 0, 1]
          ];

          sides.sort((a, b) => a[0] - b[0]);

          const side = sides[0];

          nx = side[1];
          ny = side[2];
          penetration = side[0] + r;
        }

        // Position correction
        p.x += nx * (penetration + 0.02);
        p.y += ny * (penetration + 0.02);

        // Reflection
        const velocity = p.vx * nx + p.vy * ny;

        if (velocity < 0) {
          const impulse =
            (1 + this.config.restitution) * velocity;

          p.vx -= impulse * nx;
          p.vy -= impulse * ny;

          // Surface friction
          p.vx *= this.config.friction;
          p.vy *= this.config.friction;
        }
      }
    }

    // =================================
    // PARTICLE PHYSICS
    // =================================

    updateParticle(p, dt) {
      const delta = dt / 16.667;

      p.vy += this.config.gravity * delta;

      p.vx += (
        this.config.wind +
        this.random(-this.config.windVariation,
          this.config.windVariation)
      ) * delta;

      p.x += p.vx * delta;
      p.y += p.vy * delta;

      p.vx *= Math.pow(0.999, delta);
      p.vy *= Math.pow(0.999, delta);

      p.rotation += p.rotationSpeed * delta;

      this.resolveCollision(p);

      if (p.x < -20) p.x = this.width + 20;
      if (p.x > this.width + 20) p.x = -20;

      if (p.y > this.height + 30) {
        Object.assign(p, this.createParticle());
      }
    }

    // =================================
    // RENDERING
    // =================================

    drawParticle(p) {
      const ctx = this.ctx;

      ctx.save();

      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      ctx.globalAlpha =
        p.opacity * this.config.opacity;

      ctx.fillStyle = this.config.color;

      ctx.beginPath();

      ctx.arc(
        0,
        0,
        p.radius,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
    }

    render() {
      this.ctx.clearRect(
        0,
        0,
        this.width,
        this.height
      );

      this.particles.forEach(p => {
        this.drawParticle(p);
      });
    }

    // =================================
    // ANIMATION LOOP
    // =================================

    animate(time) {
      if (!this.running) return;

      const dt = this.lastTime
        ? Math.min(time - this.lastTime, 32)
        : 16.667;

      this.lastTime = time;

      // Dynamically detect UI changes
      if (
        time - this.lastScan >
        this.config.collisionInterval
      ) {
        this.detectUI();
        this.lastScan = time;
      }

      this.particles.forEach(p => {
        this.updateParticle(p, dt);
      });

      this.render();

      this.frame = requestAnimationFrame(
        this.animate
      );
    }

    // =================================
    // RESPONSIVE
    // =================================

    resize() {
      this.width = innerWidth;
      this.height = innerHeight;

      const dpr = Math.min(
        devicePixelRatio || 1,
        this.config.pixelRatio
      );

      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;

      this.canvas.style.width = this.width + "px";
      this.canvas.style.height = this.height + "px";

      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.detectUI();
    }

    bindEvents() {
      window.addEventListener(
        "resize",
        this.resize,
        { passive: true }
      );

      window.addEventListener(
        "scroll",
        () => this.detectUI(),
        { passive: true }
      );

      // Detect dynamically added UI elements
      this.observer = new MutationObserver(() => {
        this.detectUI();
      });

      this.observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [
          "class",
          "style",
          "hidden",
          "open"
        ]
      });

      document.addEventListener(
        "visibilitychange",
        () => {
          if (document.hidden) {
            this.stop();
          } else {
            this.start();
          }
        }
      );
    }

    // =================================
    // PUBLIC API
    // =================================

    start() {
      if (this.running) return;

      this.running = true;
      this.lastTime = 0;

      this.frame = requestAnimationFrame(
        this.animate
      );
    }

    stop() {
      this.running = false;

      cancelAnimationFrame(this.frame);
    }

    configure(options = {}) {
      Object.assign(this.config, options);

      this.detectUI();
    }

    destroy() {
      this.stop();

      this.observer?.disconnect();

      window.removeEventListener(
        "resize",
        this.resize
      );

      this.canvas.remove();

      this.particles = [];
      this.colliders = [];

      if (window.SnowPhysics.instance === this) {
        window.SnowPhysics.instance = null;
      }
    }
  }

  // =================================
  // GLOBAL API
  // =================================

  window.SnowPhysics = {
    instance: null,

    init(options = {}) {
      this.destroy();

      this.instance = new SnowPhysicsEngine(options);

      return this.instance;
    },

    start() {
      this.instance?.start();
    },

    stop() {
      this.instance?.stop();
    },

    configure(options) {
      this.instance?.configure(options);
    },

    destroy() {
      this.instance?.destroy();
    }
  };

  // Automatic startup
  window.SnowPhysics.init();

})();
