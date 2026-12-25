
import { useEffect, useRef } from "react";
import "components/SnowEffect/SnowEffect.css";

export default function SnowEffect({
  count = 100,
  speed = 1,
  interactionRadius = 100,
  enabled = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationId;

    const mouse = {
      x: -1000,
      y: -1000,
      radius: interactionRadius,
    };

    let particles = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    class Snow {
      constructor(randomY = true) {
        this.reset(randomY);
      }

      reset(randomY = true) {
        this.x = Math.random() * width;
        this.y = randomY ? Math.random() * height : -10;

        this.radius = Math.random() * 2.5 + 1;

        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = Math.random() * 1.2 + 0.4;

        this.opacity = Math.random() * 0.6 + 0.3;

        this.mass = this.radius * 0.8;
      }

      update() {
        // Natural snow movement
        this.vx += (Math.random() - 0.5) * 0.015;
        this.vy += 0.005;

        // Cursor collision
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius && distance > 0) {
          const force = (mouse.radius - distance) / mouse.radius;

          const push = force * 1.8;

          this.vx += (dx / distance) * push;
          this.vy += (dy / distance) * push;
        }

        // Friction
        this.vx *= 0.985;
        this.vy *= 0.995;

        // Speed limit
        const maxSpeed = 5;

        this.vx = Math.max(-maxSpeed, Math.min(maxSpeed, this.vx));
        this.vy = Math.max(-maxSpeed, Math.min(maxSpeed, this.vy));

        // Movement
        this.x += this.vx * speed;
        this.y += this.vy * speed;

        // Screen boundaries
        if (this.x < -10) this.x = width + 10;
        if (this.x > width + 10) this.x = -10;

        if (this.y > height + 10) {
          this.reset(false);
        }
      }

      draw() {
        ctx.beginPath();

        ctx.arc(
          this.x,
          this.y,
          this.radius,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = `rgba(255,255,255,${this.opacity})`;
        ctx.fill();

        ctx.closePath();
      }
    }

    const createParticles = () => {
      particles = Array.from(
        { length: count },
        () => new Snow()
      );
    };

    // Collision between snow particles
    const resolveCollisions = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];

          const dx = b.x - a.x;
          const dy = b.y - a.y;

          const distance = Math.sqrt(dx * dx + dy * dy);
          const minDistance = a.radius + b.radius;

          if (distance > 0 && distance < minDistance) {
            const overlap = minDistance - distance;

            const nx = dx / distance;
            const ny = dy / distance;

            const separation = overlap * 0.5;

            a.x -= nx * separation;
            a.y -= ny * separation;

            b.x += nx * separation;
            b.y += ny * separation;

            const relativeVelocity =
              (b.vx - a.vx) * nx +
              (b.vy - a.vy) * ny;

            if (relativeVelocity < 0) {
              const impulse = relativeVelocity * 0.3;

              a.vx += impulse * nx;
              a.vy += impulse * ny;

              b.vx -= impulse * nx;
              b.vy -= impulse * ny;
            }
          }
        }
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((particle) => {
        particle.update();
      });

      resolveCollisions();

      particles.forEach((particle) => {
        particle.draw();
      });

      animationId = requestAnimationFrame(animate);
    };

    const handleMouseMove = (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    resize();
    createParticles();
    animate();

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseout", handleMouseLeave);

    return () => {
      cancelAnimationFrame(animationId);

      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseout", handleMouseLeave);
    };
  }, [count, speed, interactionRadius, enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="snow-effect"
      aria-hidden="true"
    />
  );
}
