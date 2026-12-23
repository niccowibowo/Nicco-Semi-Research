export function initFooter() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const backTop = document.getElementById("backTop");
  if (!backTop) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  backTop.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  });

  const stage = document.getElementById("footerPlayground");
  const resetButton = document.getElementById("resetFooterShapes");
  if (!stage || !resetButton) return;

  const shapes = Array.from(stage.querySelectorAll(".geo-shape"));
  const logo = stage.querySelector(".footer-logo");
  const draggableElements = logo ? shapes.concat(logo) : shapes;
  const Matter = window.Matter;
  const physicsBodies = new Map();
  const renderedBodies = new Map();
  let engine = null;
  let boundaryBodies = [];
  let physicsFrame = 0;
  let physicsRunning = false;
  let lastPhysicsFrame = 0;
  let activeShape = null;
  let pointerOffsetX = 0;
  let pointerOffsetY = 0;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let pointerMoved = false;
  let suppressLogoClick = false;

  function setShapePosition(shape, x, y) {
    const stageRect = stage.getBoundingClientRect();
    const stageWidth = stageRect.width || stage.clientWidth || stage.parentElement.clientWidth || window.innerWidth;
    const stageHeight = stageRect.height || stage.clientHeight || 390;
    if (!stageWidth || !stageHeight) return;

    const shapeRect = shape.getBoundingClientRect();
    const halfWidth = (shapeRect.width || shape.offsetWidth || 88) / 2;
    const halfHeight = (shapeRect.height || shape.offsetHeight || 88) / 2;
    const boundedX = Math.max(halfWidth, Math.min(stageWidth - halfWidth, x));
    const boundedY = Math.max(halfHeight, Math.min(stageHeight - halfHeight, y));
    const body = physicsBodies.get(shape);

    if (body && Matter) {
      Matter.Sleeping.set(body, false);
      Matter.Body.setPosition(body, { x: boundedX, y: boundedY });
      if (!body.isStatic) {
        Matter.Body.setVelocity(body, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(body, 0);
      }
    }

    shape.style.setProperty("--x", (boundedX / stageWidth) * 100 + "%");
    shape.style.setProperty("--y", (boundedY / stageHeight) * 100 + "%");
  }

  function constrainInitialPositions() {
    const stageRect = stage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;

    draggableElements.forEach(function (shape) {
      const currentX = parseFloat(shape.style.getPropertyValue("--x")) / 100 * stageRect.width;
      const currentY = parseFloat(shape.style.getPropertyValue("--y")) / 100 * stageRect.height;
      setShapePosition(shape, currentX, currentY);
    });
  }

  function createWorldBounds() {
    if (!engine) return;
    if (boundaryBodies.length) Matter.Composite.remove(engine.world, boundaryBodies);

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const wall = 120;
    boundaryBodies = [
      Matter.Bodies.rectangle(width / 2, height + wall / 2, width + wall * 2, wall, {
        isStatic: true,
        restitution: 0.78,
      }),
      Matter.Bodies.rectangle(-wall / 2, height / 2, wall, height + wall * 2, { isStatic: true }),
      Matter.Bodies.rectangle(width + wall / 2, height / 2, wall, height + wall * 2, { isStatic: true }),
      Matter.Bodies.rectangle(width / 2, -wall / 2, width + wall * 2, wall, { isStatic: true }),
    ];
    Matter.Composite.add(engine.world, boundaryBodies);
  }

  function renderPhysicsBodies() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;

    physicsBodies.forEach(function (body, element) {
      const previous = renderedBodies.get(element);
      if (body.isSleeping && previous) return;

      const positionX = body.position.x;
      const positionY = body.position.y;
      const angle = body.angle;
      if (previous && Math.abs(previous.x - positionX) < 0.05 &&
          Math.abs(previous.y - positionY) < 0.05 && Math.abs(previous.angle - angle) < 0.001) {
        return;
      }

      element.style.setProperty("--x", (positionX / width) * 100 + "%");
      element.style.setProperty("--y", (positionY / height) * 100 + "%");
      element.style.setProperty("--physics-rotation", (angle * 180 / Math.PI) + "deg");
      renderedBodies.set(element, { x: positionX, y: positionY, angle: angle });
    });
  }

  function updatePhysics(timestamp) {
    if (!physicsRunning || !engine) return;
    const delta = lastPhysicsFrame ? Math.min(timestamp - lastPhysicsFrame, 1000 / 60) : 1000 / 60;
    lastPhysicsFrame = timestamp;
    Matter.Engine.update(engine, delta);
    renderPhysicsBodies();

    const hasAwakeBodies = Array.from(physicsBodies.values()).some(function (body) {
      return !body.isStatic && !body.isSleeping;
    });
    if (!hasAwakeBodies) {
      physicsRunning = false;
      physicsFrame = 0;
      lastPhysicsFrame = 0;
      return;
    }

    physicsFrame = window.requestAnimationFrame(updatePhysics);
  }

  function startPhysics() {
    if (physicsRunning || !engine) return;
    physicsRunning = true;
    lastPhysicsFrame = 0;
    physicsFrame = window.requestAnimationFrame(updatePhysics);
  }

  function stopPhysics() {
    physicsRunning = false;
    lastPhysicsFrame = 0;
    window.cancelAnimationFrame(physicsFrame);
  }

  function initializePhysics() {
    if (!Matter) return;

    engine = Matter.Engine.create({ enableSleeping: true });
    engine.gravity.x = 0;
    engine.gravity.y = 1;
    engine.gravity.scale = 0.001;

    draggableElements.forEach(function (element, index) {
      const rect = element.getBoundingClientRect();
      const width = Math.max(element.offsetWidth, rect.width, 24);
      const height = Math.max(element.offsetHeight, rect.height, 24);
      const x = parseFloat(element.style.getPropertyValue("--x")) / 100 * stage.clientWidth;
      const y = parseFloat(element.style.getPropertyValue("--y")) / 100 * stage.clientHeight;
      const angle = (parseFloat(element.style.getPropertyValue("--rotate")) || 0) * Math.PI / 180;
      const options = {
        angle: angle,
        restitution: 0.76,
        friction: 0.12,
        frictionAir: 0.012,
        density: 0.001,
      };
      let body;

      if (element.classList.contains("geo-shape--disc") || element.classList.contains("geo-shape--dot") || element.classList.contains("geo-shape--ring")) {
        body = Matter.Bodies.circle(x, y, Math.min(width, height) / 2, options);
      } else {
        body = Matter.Bodies.rectangle(x, y, width, height, options);
      }

      physicsBodies.set(element, body);
      element.style.setProperty("--physics-rotation", (angle * 180 / Math.PI) + "deg");
      Matter.Composite.add(engine.world, body);
      Matter.Body.setVelocity(body, { x: (index % 3 - 1) * 0.35, y: 0 });
    });

    createWorldBounds();

    if ("IntersectionObserver" in window) {
      const physicsObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) startPhysics();
        else stopPhysics();
      }, { rootMargin: "140px 0px" });
      physicsObserver.observe(stage);
    } else {
      startPhysics();
    }
  }

  constrainInitialPositions();
  initializePhysics();
  window.addEventListener("resize", function () {
    constrainInitialPositions();
    createWorldBounds();
  }, { passive: true });

  draggableElements.forEach(function (shape) {
    shape.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      event.preventDefault();
      shape.focus({ preventScroll: true });
      activeShape = shape;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
      pointerMoved = false;
      const body = physicsBodies.get(shape);
      if (body && Matter) {
        Matter.Sleeping.set(body, false);
        Matter.Body.setStatic(body, true);
      }
      physicsBodies.forEach(function (otherBody) {
        if (!otherBody.isStatic) Matter.Sleeping.set(otherBody, false);
      });
      startPhysics();
      const shapeRect = shape.getBoundingClientRect();
      pointerOffsetX = event.clientX - (shapeRect.left + shapeRect.width / 2);
      pointerOffsetY = event.clientY - (shapeRect.top + shapeRect.height / 2);
      shape.classList.add("is-dragging");
      shape.setPointerCapture(event.pointerId);
    });

    shape.addEventListener("pointermove", function (event) {
      if (activeShape !== shape) return;
      if (Math.abs(event.clientX - pointerStartX) + Math.abs(event.clientY - pointerStartY) > 4) {
        pointerMoved = true;
      }
      const stageRect = stage.getBoundingClientRect();
      setShapePosition(
        shape,
        event.clientX - stageRect.left - pointerOffsetX,
        event.clientY - stageRect.top - pointerOffsetY
      );
    });

    function finishDrag() {
      if (activeShape !== shape) return;
      const dragged = pointerMoved;
      shape.classList.remove("is-dragging");
      activeShape = null;
      pointerMoved = false;
      const body = physicsBodies.get(shape);
      if (body && Matter) {
        Matter.Body.setStatic(body, false);
        Matter.Body.setVelocity(body, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(body, 0);
        Matter.Sleeping.set(body, false);
        startPhysics();
      }

      if (shape === logo && dragged) {
        suppressLogoClick = true;
        window.setTimeout(function () {
          suppressLogoClick = false;
        }, 0);
      }
    }

    shape.addEventListener("pointerup", finishDrag);
    shape.addEventListener("pointercancel", finishDrag);

    shape.addEventListener("keydown", function (event) {
      const directions = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      };
      const direction = directions[event.key];
      if (!direction) return;

      event.preventDefault();
      const stageRect = stage.getBoundingClientRect();
      const shapeRect = shape.getBoundingClientRect();
      const step = event.shiftKey ? 32 : 14;
      setShapePosition(
        shape,
        shapeRect.left - stageRect.left + shapeRect.width / 2 + direction[0] * step,
        shapeRect.top - stageRect.top + shapeRect.height / 2 + direction[1] * step
      );
      startPhysics();
    });
  });

  if (logo) {
    logo.addEventListener("click", function (event) {
      if (!suppressLogoClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressLogoClick = false;
    });
  }

  resetButton.addEventListener("click", function () {
    const stageRect = stage.getBoundingClientRect();
    const stageWidth = stageRect.width || stage.clientWidth || stage.parentElement.clientWidth || window.innerWidth;
    const stageHeight = stageRect.height || stage.clientHeight || 390;

    draggableElements.forEach(function (shape) {
      setShapePosition(
        shape,
        parseFloat(shape.dataset.homeX) / 100 * stageWidth,
        parseFloat(shape.dataset.homeY) / 100 * stageHeight
      );
      const body = physicsBodies.get(shape);
      if (body && Matter) {
        const homeAngle = (parseFloat(shape.style.getPropertyValue("--rotate")) || 0) * Math.PI / 180;
        Matter.Body.setAngle(body, homeAngle);
        Matter.Body.setVelocity(body, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(body, 0);
        Matter.Sleeping.set(body, false);
      }
    });
    startPhysics();
  });
}