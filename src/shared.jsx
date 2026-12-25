import { useEffect, useRef, useState } from "react";
import { toolGroups, workCards } from "./data.js";

const navigation = [
  ["home", "index.html#home", "Home", "01"],
  ["work", "works.html#work", "Work", "02"],
  ["about", "about.html#about", "About", "03"],
  ["journal", "journal.html", "Journal", "04"],
  ["contact", "contact.html", "Contact", "05"]
];

export function Cursor() {
  const cursorRef = useRef(null);
  const followerRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cursor = cursorRef.current;
    const follower = followerRef.current;
    let frame = 0;
    let x = -100;
    let y = -100;
    let followX = -100;
    let followY = -100;

    const onMove = (event) => {
      x = event.clientX;
      y = event.clientY;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const animate = () => {
      followX += (x - followX) * 0.16;
      followY += (y - followY) * 0.16;
      follower.style.transform = `translate3d(${followX}px, ${followY}px, 0)`;
      if (Math.abs(x - followX) + Math.abs(y - followY) > 0.2) frame = requestAnimationFrame(animate);
      else frame = 0;
    };
    const onOver = (event) => {
      if (event.target.closest("a, button, [data-cursor-hover], .work-image")) follower.classList.add("is-hover");
    };
    const onOut = (event) => {
      if (event.target.closest("a, button, [data-cursor-hover], .work-image")) follower.classList.remove("is-hover");
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <>
    <div className="cursor" ref={cursorRef} aria-hidden="true" />
    <div className="cursor-follower" ref={followerRef} aria-hidden="true" />
  </>;
}

export function Navbar({ activePage }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(window.scrollY > 80);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 80);
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("scroll", updateScroll, { passive: true });
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return <>
    <header className={`site-header${scrolled ? " scrolled" : ""}`} id="siteHeader">
      <nav className="nav" aria-label="Primary">
        <a href="index.html#home" className="nav-logo" aria-label="NICCO homepage">
          <img src="assets/Logo.svg" alt="NICCO® Logo" />
        </a>
        <ul className="nav-links">
          {navigation.map(([key, href, label]) => (
            <li key={key}><a className={activePage === key ? "is-active" : ""} aria-current={activePage === key ? "page" : undefined} href={href}>{label}</a></li>
          ))}
        </ul>
        <button className={`menu-toggle${open ? " is-open" : ""}`} id="menuToggle" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobileMenu" onClick={() => setOpen((value) => !value)}>
          <span /><span />
        </button>
      </nav>
    </header>
    <div className={`mobile-menu${open ? " is-open" : ""}`} id="mobileMenu" aria-hidden={!open}>
      <nav className="mobile-menu-inner" aria-label="Mobile">
        <ul>
          {navigation.map(([key, href, label, number]) => (
            <li className={activePage === key ? "is-active" : ""} key={key}>
              <a href={href} aria-current={activePage === key ? "page" : undefined} onClick={() => setOpen(false)}><span>{number}</span>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mobile-menu-footer">
        <a href="mailto:niccowibowo0@gmail.com">niccowibowo0@gmail.com</a>
        <div className="mobile-socials">
          <a href="https://www.instagram.com/niccohartawan_/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.linkedin.com/in/nicco-hartawan-wibowo/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="https://github.com/niccowibowo" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </div>
    </div>
  </>;
}

const initialPositions = {
  logo: [50, 51],
  disc: [9, 30],
  square: [23, 72],
  dot: [37, 19],
  diamond: [62, 21],
  ring: [79, 64],
  pill: [91, 26],
  triangle: [47, 78],
  outline: [68, 79]
};

const shapes = [
  ["disc", "Lingkaran coral"],
  ["square", "Kotak hijau"],
  ["dot", "Titik putih"],
  ["diamond", "Belah ketupat biru"],
  ["ring", "Cincin kuning"],
  ["pill", "Pil merah muda"],
  ["triangle", "Segitiga merah muda"],
  ["outline", "Kotak garis putih"]
];

export function Footer() {
  const [positions, setPositions] = useState(initialPositions);
  const [dragging, setDragging] = useState("");
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [motionPending, setMotionPending] = useState(false);
  const [motionMessage, setMotionMessage] = useState("");
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const physicsRef = useRef(new Map());
  const startPhysicsRef = useRef(null);
  const gravityRef = useRef({ x: 0, y: 1500 });
  const orientationHandlerRef = useRef(null);
  const orientationTimeoutRef = useRef(null);
  const movedLogo = useRef(false);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    let frame = 0;
    let previousTime = 0;
    const applyPosition = (body) => {
      body.element.style.left = `${(body.x / stage.clientWidth) * 100}%`;
      body.element.style.top = `${(body.y / stage.clientHeight) * 100}%`;
      body.element.style.setProperty("--physics-rotation", `${body.rotation}deg`);
    };
    const startPhysics = () => {
      if (!physicsRef.current.size) {
        const stageRect = stage.getBoundingClientRect();
        stage.querySelectorAll("[data-physics-key]").forEach((element) => {
          const rect = element.getBoundingClientRect();
          const key = element.dataset.physicsKey;
          physicsRef.current.set(key, {
            element,
            x: rect.left - stageRect.left + rect.width / 2,
            y: rect.top - stageRect.top + rect.height / 2,
            vx: Math.random() * 100 - 50,
            vy: 0,
            rotation: 0,
            angularVelocity: Math.random() * 50 - 25
          });
        });
      }

      if (reduceMotion || frame) return;
      previousTime = performance.now();
      const animate = (time) => {
        const delta = Math.min((time - previousTime) / 1000, 0.032);
        previousTime = time;
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        const bodies = Array.from(physicsRef.current.values());

        const boundsFor = (body) => {
          const angle = body.rotation * (Math.PI / 180);
          const boxWidth = Math.abs(Math.cos(angle)) * body.element.offsetWidth
            + Math.abs(Math.sin(angle)) * body.element.offsetHeight;
          const boxHeight = Math.abs(Math.sin(angle)) * body.element.offsetWidth
            + Math.abs(Math.cos(angle)) * body.element.offsetHeight;
          return {
            halfWidth: Math.min(boxWidth / 2, width / 2),
            halfHeight: Math.min(boxHeight / 2, height / 2),
            mass: Math.max(1, (boxWidth * boxHeight) / 2500)
          };
        };
        const containBody = (body) => {
          const { halfWidth, halfHeight } = boundsFor(body);
          if (body.x < halfWidth) {
            body.x = halfWidth;
            if (body.vx < 0) body.vx *= -0.72;
          } else if (body.x > width - halfWidth) {
            body.x = width - halfWidth;
            if (body.vx > 0) body.vx *= -0.72;
          }
          if (body.y < halfHeight) {
            body.y = halfHeight;
            if (body.vy < 0) body.vy *= -0.64;
          } else if (body.y > height - halfHeight) {
            body.y = height - halfHeight;
            if (body.vy > 0) body.vy *= -0.64;
          }
        };

        bodies.forEach((body) => {
          body.vx += gravityRef.current.x * delta;
          body.vy += gravityRef.current.y * delta;
          body.x += body.vx * delta;
          body.y += body.vy * delta;
          body.rotation = (body.rotation + body.angularVelocity * delta) % 360;
          body.vx *= Math.pow(0.992, delta * 60);
          containBody(body);
        });

        for (let iteration = 0; iteration < 4; iteration += 1) {
          for (let firstIndex = 0; firstIndex < bodies.length; firstIndex += 1) {
            const first = bodies[firstIndex];
            for (let secondIndex = firstIndex + 1; secondIndex < bodies.length; secondIndex += 1) {
              const second = bodies[secondIndex];
              if (first === dragRef.current?.body || second === dragRef.current?.body) continue;

              const firstBounds = boundsFor(first);
              const secondBounds = boundsFor(second);
              const differenceX = second.x - first.x;
              const differenceY = second.y - first.y;
              const overlapX = firstBounds.halfWidth + secondBounds.halfWidth - Math.abs(differenceX);
              const overlapY = firstBounds.halfHeight + secondBounds.halfHeight - Math.abs(differenceY);
              if (overlapX <= 0 || overlapY <= 0) continue;

              const normalX = overlapX < overlapY ? (differenceX < 0 ? -1 : 1) : 0;
              const normalY = normalX === 0 ? (differenceY < 0 ? -1 : 1) : 0;
              const overlap = normalX ? overlapX : overlapY;
              const inverseFirstMass = 1 / firstBounds.mass;
              const inverseSecondMass = 1 / secondBounds.mass;
              const inverseMassSum = inverseFirstMass + inverseSecondMass;
              first.x -= normalX * overlap * (inverseFirstMass / inverseMassSum);
              first.y -= normalY * overlap * (inverseFirstMass / inverseMassSum);
              second.x += normalX * overlap * (inverseSecondMass / inverseMassSum);
              second.y += normalY * overlap * (inverseSecondMass / inverseMassSum);

              const relativeVelocity = (second.vx - first.vx) * normalX
                + (second.vy - first.vy) * normalY;
              if (relativeVelocity < 0) {
                const impulse = -(1 + 0.42) * relativeVelocity / inverseMassSum;
                first.vx -= impulse * normalX * inverseFirstMass;
                first.vy -= impulse * normalY * inverseFirstMass;
                second.vx += impulse * normalX * inverseSecondMass;
                second.vy += impulse * normalY * inverseSecondMass;
              }
            }
          }
          bodies.forEach(containBody);
        }

        bodies.forEach(applyPosition);
        frame = window.requestAnimationFrame(animate);
      };
      frame = window.requestAnimationFrame(animate);
    };

    startPhysicsRef.current = startPhysics;
    let observer;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startPhysics();
          observer.disconnect();
        }
      }, { threshold: 0.05 });
      observer.observe(stage);
    } else {
      startPhysics();
    }

    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(frame);
      if (orientationHandlerRef.current) {
        window.removeEventListener("deviceorientation", orientationHandlerRef.current, true);
      }
      window.clearTimeout(orientationTimeoutRef.current);
      startPhysicsRef.current = null;
      physicsRef.current.clear();
    };
  }, [reduceMotion]);

  const setBodyPosition = (body, stage, x, y) => {
    const halfWidth = Math.min(body.element.offsetWidth / 2, stage.clientWidth / 2);
    const halfHeight = Math.min(body.element.offsetHeight / 2, stage.clientHeight / 2);
    body.x = Math.max(halfWidth, Math.min(stage.clientWidth - halfWidth, x));
    body.y = Math.max(halfHeight, Math.min(stage.clientHeight - halfHeight, y));
    body.element.style.left = `${(body.x / stage.clientWidth) * 100}%`;
    body.element.style.top = `${(body.y / stage.clientHeight) * 100}%`;
  };

  const startDrag = (event, key) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const stage = stageRef.current;
    startPhysicsRef.current?.();
    const body = physicsRef.current.get(key);
    if (!stage || !body) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      key,
      body,
      moved: false,
      offsetX: event.clientX - (rect.left + rect.width / 2),
      offsetY: event.clientY - (rect.top + rect.height / 2),
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now()
    };
    body.vx = 0;
    body.vy = 0;
    setDragging(key);
    if (key === "logo") movedLogo.current = false;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
  };

  const moveDrag = (event) => {
    if (!dragRef.current || !stageRef.current) return;
    const drag = dragRef.current;
    const now = performance.now();
    const elapsed = Math.max((now - drag.lastTime) / 1000, 0.001);
    const deltaX = event.clientX - drag.lastX;
    const deltaY = event.clientY - drag.lastY;
    drag.body.vx = Math.max(-2200, Math.min(2200, deltaX / elapsed));
    drag.body.vy = Math.max(-2200, Math.min(2200, deltaY / elapsed));
    drag.body.angularVelocity = drag.body.vx * 0.12;
    if (Math.abs(deltaX) + Math.abs(deltaY) > 2) {
      drag.moved = true;
      if (drag.key === "logo") movedLogo.current = true;
    }
    const rect = stageRef.current.getBoundingClientRect();
    setBodyPosition(drag.body, stageRef.current, event.clientX - rect.left - drag.offsetX, event.clientY - rect.top - drag.offsetY);
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.lastTime = now;
  };

  const finishDrag = () => {
    dragRef.current = null;
    setDragging("");
  };

  const moveWithKeyboard = (event, key) => {
    const direction = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1]
    }[event.key];
    if (!direction) return;
    event.preventDefault();
    const stage = stageRef.current;
    const body = physicsRef.current.get(key);
    const step = event.shiftKey ? 32 : 14;
    if (stage && body) {
      setBodyPosition(body, stage, body.x + direction[0] * step, body.y + direction[1] * step);
      body.vx = 0;
      body.vy = 0;
      return;
    }
    const rect = stage.getBoundingClientRect();
    setPositions((current) => {
      const [x, y] = current[key];
      return {
        ...current,
        [key]: [
          Math.max(4, Math.min(96, x + (direction[0] * step / rect.width) * 100)),
          Math.max(6, Math.min(94, y + (direction[1] * step / rect.height) * 100))
        ]
      };
    });
  };

  const positionStyle = (key, angle = 0) => ({
    "--x": `${positions[key][0]}%`,
    "--y": `${positions[key][1]}%`,
    "--rotate": `${angle}deg`
  });
  const toggleMotionControl = async () => {
    if (orientationHandlerRef.current) {
      window.removeEventListener("deviceorientation", orientationHandlerRef.current, true);
      orientationHandlerRef.current = null;
      window.clearTimeout(orientationTimeoutRef.current);
      gravityRef.current = { x: 0, y: 1500 };
      setMotionEnabled(false);
      setMotionMessage("Kontrol gyro dimatikan.");
      return;
    }

    if (reduceMotion) {
      setMotionMessage("Kontrol gyro nonaktif karena pengaturan reduce motion aktif.");
      return;
    }
    if (!window.isSecureContext) {
      setMotionMessage("Kontrol gyro memerlukan halaman HTTPS.");
      return;
    }

    const orientationApi = window.DeviceOrientationEvent;
    if (!orientationApi) {
      setMotionMessage("Sensor orientasi tidak tersedia di perangkat ini.");
      return;
    }

    setMotionPending(true);
    try {
      if (typeof orientationApi.requestPermission === "function") {
        const permission = await orientationApi.requestPermission();
        if (permission !== "granted") {
          setMotionMessage("Izin sensor ditolak. Kamu tetap bisa menyeret bentuk.");
          return;
        }
      }

      startPhysicsRef.current?.();
      let reference = null;
      let receivedReading = false;
      const handleOrientation = (event) => {
        if (event.beta === null || event.gamma === null) return;
        receivedReading = true;
        window.clearTimeout(orientationTimeoutRef.current);
        if (!reference) {
          reference = { beta: event.beta, gamma: event.gamma };
          return;
        }

        const normalizeAngle = (angle) => ((angle + 540) % 360) - 180;
        const beta = normalizeAngle(event.beta - reference.beta) * (Math.PI / 180);
        const gamma = normalizeAngle(event.gamma - reference.gamma) * (Math.PI / 180);
        const tilt = Math.cos(beta) * Math.cos(gamma);
        gravityRef.current = {
          x: Math.sin(gamma) * Math.cos(beta) * 1500,
          y: tilt * 1500
        };
      };

      orientationHandlerRef.current = handleOrientation;
      window.addEventListener("deviceorientation", handleOrientation, true);
      setMotionEnabled(true);
      setMotionMessage("Gyro aktif. Miringkan perangkat untuk menggerakkan bentuk.");
      orientationTimeoutRef.current = window.setTimeout(() => {
        if (receivedReading || orientationHandlerRef.current !== handleOrientation) return;
        window.removeEventListener("deviceorientation", handleOrientation, true);
        orientationHandlerRef.current = null;
        gravityRef.current = { x: 0, y: 1500 };
        setMotionEnabled(false);
        setMotionMessage("Sensor orientasi tidak merespons. Drag tetap bisa digunakan.");
      }, 3000);
    } catch (error) {
      const message = error instanceof Error ? error.message : "permintaan izin ditolak.";
      setMotionMessage(`Izin sensor tidak berhasil: ${message}`);
    } finally {
      setMotionPending(false);
    }
  };
  const resetPositions = () => {
    const stage = stageRef.current;
    if (!stage || !physicsRef.current.size) {
      setPositions({ ...initialPositions });
      return;
    }
    physicsRef.current.forEach((body, key) => {
      const [x, y] = initialPositions[key];
      setBodyPosition(body, stage, (x / 100) * stage.clientWidth, (y / 100) * stage.clientHeight);
      body.vx = 0;
      body.vy = 0;
      body.angularVelocity = 0;
    });
  };

  return <footer className="footer">
    <section className="footer-lab" aria-labelledby="footerLabTitle">
      <div className="footer-lab-inner">
        <div className="footer-lab-meta">
          <h2 id="footerLabTitle">NICCO® / FORM STUDY</h2>
          <p>Drag to throw · Arrow keys to move</p>
          <button
            className="footer-lab-motion"
            type="button"
            aria-label={motionEnabled ? "Matikan kontrol gyro" : "Aktifkan kontrol gyro"}
            aria-pressed={motionEnabled}
            disabled={motionPending}
            onClick={toggleMotionControl}
          >{motionPending ? "Meminta izin…" : motionEnabled ? "Gyro aktif" : "Gyro"}</button>
          <button className="footer-lab-reset" type="button" title="Reset positions" aria-label="Reset posisi bentuk" onClick={resetPositions}>↺</button>
        </div>
        {motionMessage && <p className="footer-lab-motion-status" role="status">{motionMessage}</p>}
        <div className="footer-lab-stage" ref={stageRef} id="footerPlayground" role="group" aria-label="Bentuk bisa dilempar dengan pointer atau dipindahkan memakai tombol panah" tabIndex={-1} onPointerMove={moveDrag} onPointerUp={finishDrag} onPointerCancel={finishDrag}>
          <a
            href="index.html#home"
            className={`footer-logo${dragging === "logo" ? " is-dragging" : ""}`}
            data-physics-key="logo"
            style={positionStyle("logo")}
            aria-label="NICCO, seret untuk memindahkan atau tekan Enter untuk kembali ke atas"
            aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
            onPointerDown={(event) => startDrag(event, "logo")}
            onKeyDown={(event) => moveWithKeyboard(event, "logo")}
            onClick={(event) => {
              if (!movedLogo.current) return;
              event.preventDefault();
              movedLogo.current = false;
            }}
          >
            {"NICCO".split("").map((letter, index) => <span className="footer-logo-letter" key={`${letter}-${index}`} aria-hidden="true">{letter}</span>)}
            <sup aria-hidden="true">®</sup>
          </a>
          {shapes.map(([key, label], index) => (
            <button
              className={`geo-shape geo-shape--${key}${dragging === key ? " is-dragging" : ""}`}
              data-physics-key={key}
              style={positionStyle(key, [-12, 8, 0, 18, -10, 12, -5, 14][index])}
              type="button"
              key={key}
              aria-label={`${label}. Gunakan tombol panah untuk memindahkan.`}
              aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
              onPointerDown={(event) => startDrag(event, key)}
              onKeyDown={(event) => moveWithKeyboard(event, key)}
            ><span /></button>
          ))}
        </div>
      </div>
    </section>
    <div className="footer-top">
      <div className="footer-brand">
        <p>Independent Creative Studio.<br />Turning ideas into meaningful digital experiences.</p>
      </div>
      <nav className="footer-nav" aria-label="Footer">
        <div>
          <h5>Navigate</h5>
          <a href="index.html#home">Home</a>
          <a href="works.html#work">Work</a>
          <a href="about.html#about">About</a>
          <a href="journal.html">Journal</a>
          <a href="contact.html">Contact</a>
        </div>
        <div>
          <h5>Social</h5>
          <a href="https://www.instagram.com/niccohartawan_/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.linkedin.com/in/nicco-hartawan-wibowo/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="https://github.com/niccowibowo" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="mailto:niccowibowo0@gmail.com">Email</a>
        </div>
      </nav>
    </div>
    <div className="footer-bottom">
      <span>© <span id="year">{new Date().getFullYear()}</span> NICCO®. All rights reserved.</span>
      <button className="back-top" id="backTop" type="button" onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })}>Back to top <span aria-hidden="true">↑</span></button>
    </div>
  </footer>;
}

export function AboutSection() {
  const aboutImageRef = useRef(null);

  useEffect(() => {
    const card = aboutImageRef.current;
    const supportsTilt = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!card || !supportsTilt || reduceMotion) return undefined;

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    const updateTilt = () => {
      frame = 0;
      const bounds = card.getBoundingClientRect();
      const horizontal = ((pointerX - bounds.left) / bounds.width) * 2 - 1;
      const vertical = ((pointerY - bounds.top) / bounds.height) * 2 - 1;
      card.style.transform = `perspective(900px) rotateX(${-vertical * 7}deg) rotateY(${horizontal * 7}deg) scale3d(1.015, 1.015, 1.015)`;
    };
    const handlePointerMove = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(updateTilt);
    };
    const resetTilt = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      card.style.removeProperty("transform");
    };

    card.addEventListener("pointermove", handlePointerMove);
    card.addEventListener("pointerleave", resetTilt);
    return () => {
      card.removeEventListener("pointermove", handlePointerMove);
      card.removeEventListener("pointerleave", resetTilt);
      resetTilt();
    };
  }, []);

  return <section id="about" className="section about">
    <div className="container">
      <div className="section-head">
        <h1 className="section-label selected-works-heading" data-reveal>About</h1>
        <span className="section-count" data-reveal data-delay="1">(01)</span>
      </div>
      <div className="about-grid">
        <div className="about-visual" data-reveal>
          <div className="about-image" data-about-tilt ref={aboutImageRef}>
            <img src="assets/img/My Profile.png" alt="Portrait of Nicco" loading="lazy" />
          </div>
          <p className="about-caption">Nicco — Creative Developer &amp; Visual Designer, Indonesia.</p>
        </div>
        <div className="about-content">
          <h2 className="section-title reveal-words">
            <span className="line"><span className="word" style={{ "--d": ".05s" }}><span>More</span></span>
              <span className="word" style={{ "--d": ".1s" }}><span>Than</span></span>
              <span className="word" style={{ "--d": ".15s" }}><span>Just</span></span>
              <span className="word" style={{ "--d": ".2s" }}><span><em>Design.</em></span></span>
            </span>
          </h2>
          <div className="about-text" data-reveal data-delay="1">
            <p>Saya Nicco — seorang creative enthusiast yang tertarik pada persimpangan antara <strong>visual communication</strong>, <strong>graphic design</strong>, <strong>UI/UX design</strong>, <strong>branding</strong>, dan <strong>web development</strong>.</p>
            <p>Saya menggabungkan kreativitas dan teknologi untuk membangun identitas visual serta pengalaman digital yang bermakna — bukan sekadar tampilan yang menarik, tetapi sesuatu yang punya alasan untuk ada.</p>
          </div>
          <div className="about-columns">
            <div className="about-block" data-reveal data-delay="2">
              <h4>Philosophy</h4>
              <p>Design is a way of thinking. Reduce until only the essential remains, then let typography, space, and rhythm do the talking.</p>
            </div>
            <div className="about-block" data-reveal data-delay="3">
              <h4>Approach</h4>
              <p>Understand first, then build. Every decision — from grid to motion — serves clarity, character, and the people who use it.</p>
            </div>
          </div>
          <ul className="about-skills" data-reveal data-delay="4">
            {["Graphic Design", "Brand Identity", "UI/UX Design", "Web Development", "Creative Coding", "Digital Experience", "Motion & Visual Design"].map((skill) => <li key={skill}>{skill}</li>)}
          </ul>
        </div>
      </div>
    </div>
  </section>;
}

export function ToolsSection() {
  return <section className="section tools">
    <div className="container">
      <div className="section-head">
        <h1 className="section-label selected-works-heading" data-reveal>Tools &amp; Expertise</h1>
        <span className="section-count" data-reveal data-delay="1">(05)</span>
      </div>
      <div className="tools-grid">
        {toolGroups.map((group, groupIndex) => (
          <div className="tools-col" data-reveal data-delay={groupIndex} key={group.title}>
            <h4>{group.title}</h4>
            <ul>
              {group.tools.map(([name, logo, iconClass]) => (
                <li key={name}>
                  <span className={`tool-icon tool-icon--${iconClass}`} aria-hidden="true"><img src={logo} alt="" loading="lazy" /></span>
                  <span className="tool-name">{name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </section>;
}

export function SelectedWorks() {
  const [industry, setIndustry] = useState("all");
  const [service, setService] = useState("all");
  const [sort, setSort] = useState("asc");

  const visible = workCards
    .filter((item) => (industry === "all" || item.industry === industry) && (service === "all" || item.services.includes(service)))
    .sort((a, b) => sort === "desc" ? b.year - a.year || workCards.indexOf(a) - workCards.indexOf(b) : a.year - b.year || workCards.indexOf(a) - workCards.indexOf(b));

  return <section id="work" className="section work">
    <div className="container">
      <div className="section-head">
        <h1 className="section-label selected-works-heading" data-reveal>Selected Works</h1>
        <div className="work-toolbar" data-reveal data-delay="1">
          <div className="work-filter">
            <label htmlFor="industryFilter">Industry</label>
            <select id="industryFilter" aria-label="Filter proyek berdasarkan industri" value={industry} onChange={(event) => setIndustry(event.target.value)}>
              <option value="all">All Industries</option><option value="education">Education</option><option value="creative">Creative</option><option value="government">Government</option><option value="art">Art &amp; Culture</option>
            </select>
          </div>
          <div className="work-filter">
            <label htmlFor="serviceFilter">Services</label>
            <select id="serviceFilter" aria-label="Filter proyek berdasarkan layanan" value={service} onChange={(event) => setService(event.target.value)}>
              <option value="all">All Services</option><option value="web-development">Web Development</option><option value="branding">Brand Identity</option><option value="uiux">UI/UX Design</option><option value="graphic-design">Graphic Design</option><option value="creative-exploration">Creative Exploration</option>
            </select>
          </div>
          <div className="work-filter work-sort">
            <label htmlFor="workSort">Year</label>
            <select id="workSort" aria-label="Urutkan proyek berdasarkan tahun" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="asc">Oldest</option><option value="desc">Newest</option>
            </select>
          </div>
          <span className="section-count" id="workCount">({String(visible.length).padStart(2, "0")})</span>
        </div>
      </div>
      <div className="works-grid">
        {visible.map((item, index) => (
          <article className={`work-item work-item--${["a", "b", "c", "d"][index] || "a"}`} data-reveal key={item.id}>
            <a className="work-image" href={`project.html?project=${item.id}`} aria-label={`View ${item.title} project`}>
              <img src={item.image} alt={item.imageAlt} loading="lazy" />
              <span className="work-view">View Project ↗</span>
            </a>
            <div className="work-info">
              <div className="work-info-top"><h3 className="work-title">{item.title}</h3><span className="work-year">{item.year}</span></div>
              <p className="work-cat">{item.category}</p>
              <p className="work-desc">{item.description}</p>
              <a className="work-btn" href={`project.html?project=${item.id}`}>View Project <span aria-hidden="true">↗</span></a>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>;
}
