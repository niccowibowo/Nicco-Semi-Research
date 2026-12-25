
(function () {
  "use strict";

  if (window.InteractiveSnow) return;

  const DEFAULTS = {
    count: 100,
    speed: 1.2,
    wind: 0.15,
    interactionRadius: 100,
    interactionForce: 2.5,
    collision: true,
    mouseInteraction: true,
    opacity: 0.85,
    minSize: 1,
    maxSize: 4,
    color: "#ffffff",
    zIndex: 9999
  };

  class SnowEffect {
    constructor(options = {}) {
      this.options = { ...DEFAULTS, ...options };

      this.canvas = document.createElement("canvas");
      this.canvas.className = "interactive-snow-canvas";

      Object.assign(this.canvas.style, {
        position: "fixed",
        inset: "0",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: this.options.zIndex
      });

      document.body.appendChild(this.canvas);

      this.ctx = this.canvas.getContext("2d");
      this.particles = [];
      this.mouse = { x: -1000, y: -1000 };
      this.width = 0;
      this.height = 0;
      this.running = false;
      this.frame = null;

      this.resize = this.resize.bind(this);
      this.animate = this.animate.bind(this);
      this.onMouseMove = this.onMouseMove.bind(this);

      this.resize();
      this.createParticles();
      this.addEvents();
      this.start();
    }

    random(min, max) {
      return Math.random() * (max - min) + min;
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.width = window.innerWidth;
      this.height = window.innerHeight;

      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;

      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    createParticle() {
      const o = this.options;

      return {
        x: this.random(0, this.width),
        y: this.random(-this.height, this.height),
        radius: this.random(o.minSize, o.maxSize),
        speedY: this.random(0.5, 1.8) * o.speed,
        speedX: this.random(-0.4, 0.4),
        opacity: this.random(0.3, o.opacity),
        phase: this.random(0, Math.PI * 2),
        mass: this.random(0.7, 1.5)
      };
    }

    createParticles() {
      this.particles = Array.from(
        { length: this.options.count },
        () => this.createParticle()
      );
    }

    addEvents() {
      window.addEventListener("resize", this.resize);
      window.addEventListener("mousemove", this.onMouseMove, {
        passive: true
      });
    }

    onMouseMove(e) {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    }

    updateParticle(p, index, time) {
      const o = this.options;

      p.phase += 0.01;

      p.speedX +=
        Math.sin(p.phase + time * 0.0005) * 0.003 +
        o.wind * 0.01;

      p.speedX *= 0.995;

      if (o.mouseInteraction) {
        const dx = p.x - this.mouse.x;
        const dy = p.y - this.mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < o.interactionRadius && distance > 0) {
          const force =
            (1 - distance / o.interactionRadius) *
            o.interactionForce;

          p.speedX += (dx / distance) * force * 0.08;
          p.speedY += (dy / distance) * force * 0.08;
        }
      }

      p.x += p.speedX;
      p.y += p.speedY;

      p.speedY += 0.002;

      if (p.speedY > 3 * o.speed) {
        p.speedY = 3 * o.speed;
      }

      if (p.x < -20) p.x = this.width + 20;
      if (p.x > this.width + 20) p.x = -20;

      if (p.y > this.height + 20) {
        Object.assign(p, this.createParticle());
        p.y = -10;
      }

      if (p.y < -30) p.y = this.height + 10;
    }

    resolveCollisions() {
      if (!this.options.collision) return;

      const particles = this.particles;

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];

          const dx = b.x - a.x;
          const dy = b.y - a.y;

          const distanceSq = dx * dx + dy * dy;
          const minDistance = (a.radius + b.radius) * 1.5;

          if (
            distanceSq < minDistance * minDistance &&
            distanceSq > 0.01
          ) {
            const distance = Math.sqrt(distanceSq);
            const nx = dx / distance;
            const ny = dy / distance;
            const overlap = minDistance - distance;

            const push = overlap * 0.025;

            a.speedX -= nx * push / a.mass;
            a.speedY -= ny * push / a.mass;

            b.speedX += nx * push / b.mass;
            b.speedY += ny * push / b.mass;
          }
        }
      }
    }

    drawParticle(p) {
      const ctx = this.ctx;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

      ctx.fillStyle = this.options.color;
      ctx.globalAlpha = p.opacity;
      ctx.fill();

      ctx.globalAlpha = 1;
    }

    animate(time = 0) {
      if (!this.running) return;

      const ctx = this.ctx;

      ctx.clearRect(0, 0, this.width, this.height);

      this.particles.forEach((p, index) => {
        this.updateParticle(p, index, time);
      });

      this.resolveCollisions();

      this.particles.forEach(p => {
        this.drawParticle(p);
      });

      this.frame = requestAnimationFrame(this.animate);
    }

    start() {
      if (this.running) return;

      this.running = true;
      this.frame = requestAnimationFrame(this.animate);
    }

    stop() {
      this.running = false;
      cancelAnimationFrame(this.frame);
    }

    destroy() {
      this.stop();

      window.removeEventListener("resize", this.resize);
      window.removeEventListener("mousemove", this.onMouseMove);

      this.canvas.remove();
    }

    configure(options = {}) {
      this.options = { ...this.options, ...options };

      if (options.count !== undefined) {
        this.createParticles();
      }
    }
  }

  window.InteractiveSnow = {
    instance: null,

    init(options = {}) {
      if (this.instance) {
        this.instance.destroy();
      }

      this.instance = new SnowEffect(options);
      return this.instance;
    },

    start() {
      this.instance?.start();
    },

    stop() {
      this.instance?.stop();
    },

    destroy() {
      this.instance?.destroy();
      this.instance = null;
    },

    configure(options) {
      this.instance?.configure(options);
    }
  };

  function initialize() {
    if (!window.InteractiveSnow.instance) {
      window.InteractiveSnow.init();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
