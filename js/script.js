/* =====================================================
   NICCO® — Premium Creative Portfolio
   Vanilla JavaScript — modular & performant
===================================================== */
(async function () {
  "use strict";

  const componentSlots = document.querySelectorAll("[data-include]");
  await Promise.all(
    Array.from(componentSlots).map(async function (slot) {
      const response = await fetch(slot.dataset.include);
      if (!response.ok) {
        throw new Error("Unable to load component: " + slot.dataset.include);
      }

      const template = document.createElement("template");
      template.innerHTML = await response.text();
      slot.replaceWith(template.content);
    })
  );

  const [{ initNavbar }, { initFooter }, { initSelectedWorks }, { initProjectCarousel }, { initContactForm }, { initJournalFilter }, { initJournalDetail }] = await Promise.all([
    import("./navbar.js"),
    import("./footer.js"),
    import("./selected-works.js"),
    import("./project-carousel.js"),
    import("./contact.js"),
    import("./journal.js"),
    import("./journal-detail.js"),
  ]);
  initNavbar();
  initFooter();
  initSelectedWorks();
  initProjectCarousel();
  initContactForm();
  initJournalFilter();
  initJournalDetail();

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------------------------------------------
     3. PROJECT MODAL
  --------------------------------------------------- */
  const projects = {
    sirobot: {
      title: "SIROBOT",
      sub: "UKM Robotika POLIJE",
      category: "Digital Experience / Web Development",
      year: "2024",
      youtubeUrl: "https://www.youtube.com/watch?v=wzk_fX4FR78",
      description:
        "Pengembangan platform digital untuk organisasi mahasiswa robotika yang berfokus pada informasi, edukasi, dan pengelolaan konten. Struktur informasi disusun agar mudah dipahami, dengan sistem konten modular dan antarmuka responsif yang mendukung kebutuhan komunitas.",
      image: "https://picsum.photos/seed/sirobot-nicco/1400/1050",
    },
    lokarupa: {
      title: "LOKARUPA",
      sub: "Creative Studio Identity",
      category: "Creative Branding / Visual Identity",
      year: "2024",
      description:
        "Eksplorasi identitas visual dan konsep creative studio yang menggabungkan branding, desain grafis, dan komunikasi visual. Sistem visual dibangun melalui tipografi ekspresif, grid editorial, dan palet warna yang tegas.",
      image: "https://picsum.photos/seed/lokarupa-nicco/1000/1250",
    },
    jdn: {
      title: "JAVA DIGITAL NUSANTARA",
      sub: "Digital Service Interface",
      category: "UI/UX Design / Web Experience",
      year: "2025",
      description:
        "Eksplorasi desain antarmuka dan pengalaman pengguna untuk kebutuhan layanan digital. Fokus pada hierarki informasi, kemudahan navigasi, dan konsistensi komponen dalam sistem desain yang skalabel.",
      image: "https://picsum.photos/seed/javadigital-nicco/1100/1100",
    },
    experimental: {
      title: "EXPERIMENTAL WORKS",
      sub: "Ongoing Exploration",
      category: "Creative Exploration",
      year: "2025",
      description:
        "Kumpulan eksperimen visual, typography, motion design, dan digital artwork. Sebuah ruang bebas untuk menguji ide, tekstur, ritme, dan interaksi yang kemudian menjadi bagian dari pendekatan desain sehari-hari.",
      image: "https://picsum.photos/seed/experimental-nicco/1400/900",
    },
  };

  const modal = document.getElementById("projectModal");
  let lastFocused = null;

  if (modal) {
    const modalImage = document.getElementById("modalImage");
    const modalTitle = document.getElementById("modalTitle");
    const modalSub = document.getElementById("modalSub");
    const modalCategory = document.getElementById("modalCategory");
    const modalYear = document.getElementById("modalYear");
    const modalDesc = document.getElementById("modalDesc");
    const modalYoutube = document.getElementById("modalYoutube");

    function openModal(key) {
      const data = projects[key];
      if (!data) return;

      lastFocused = document.activeElement;

      modalImage.src = data.image;
      modalImage.alt = data.title + " preview";
      modalTitle.textContent = data.title;
      modalSub.textContent = data.sub;
      modalCategory.textContent = data.category;
      modalYear.textContent = data.year;
      modalDesc.textContent = data.description;
      if (data.youtubeUrl) {
        modalYoutube.href = data.youtubeUrl;
        modalYoutube.hidden = false;
      } else {
        modalYoutube.hidden = true;
      }

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      modal.querySelector(".modal-close").focus();
    }

    function closeModal() {
      if (!modal.classList.contains("is-open")) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    document.querySelectorAll("[data-project-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openModal(btn.dataset.projectBtn);
      });
    });

    modal.querySelectorAll("[data-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });

    modal.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      const focusables = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------------------------------------------------
     4. REVEAL ON SCROLL
  --------------------------------------------------- */
  const revealEls = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || "0", 10);
          el.style.transitionDelay = delay * 90 + "ms";
          el.classList.add("is-visible");
          revealObserver.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------------------------------------------------
     5. WORD REVEAL (hero & big titles)
  --------------------------------------------------- */
  const wordRevealEls = document.querySelectorAll(".reveal-words");

  function revealWords(el) {
    el.classList.add("is-visible");
  }

  // hero langsung tampil setelah paint
  const heroTitle = document.querySelector(".hero-title");
  if (heroTitle) {
    if (reduceMotion) {
      revealWords(heroTitle);
    } else {
      window.setTimeout(function () {
        revealWords(heroTitle);
      }, 200);
    }
  }

  // sisanya pakai observer
  if ("IntersectionObserver" in window && !reduceMotion) {
    const wordObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          revealWords(entry.target);
          wordObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );
    wordRevealEls.forEach(function (el) {
      if (el === heroTitle) return;
      wordObserver.observe(el);
    });
  } else {
    wordRevealEls.forEach(revealWords);
  }

  /* ---------------------------------------------------
     6. PROJECT IMAGE PARALLAX
  --------------------------------------------------- */
  const parallaxImgs = Array.prototype.slice.call(
    document.querySelectorAll("[data-parallax]")
  );

  let parallaxTicking = false;

  function updateParallax() {
    parallaxTicking = false;
    const vh = window.innerHeight;

    parallaxImgs.forEach(function (img) {
      const frame = img.parentElement;
      if (!frame) return;
      const rect = frame.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;

      const progress = (rect.top + rect.height / 2 - vh / 2) / vh; // -1 .. 1
      const offset = progress * 34;
      img.style.transform = "scale(1.15) translate3d(0," + offset.toFixed(2) + "px,0)";
    });
  }

  if (finePointer && !reduceMotion && parallaxImgs.length) {
    window.addEventListener(
      "scroll",
      function () {
        if (!parallaxTicking) {
          window.requestAnimationFrame(updateParallax);
          parallaxTicking = true;
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateParallax);
    updateParallax();
  }

  /* ---------------------------------------------------
     7. HERO CAROUSEL
  --------------------------------------------------- */
  const hero = document.querySelector(".hero--cinematic");
  const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
  const heroDots = Array.from(document.querySelectorAll("[data-hero-dot]"));
  const heroPrev = document.querySelector("[data-hero-prev]");
  const heroNext = document.querySelector("[data-hero-next]");
  const heroLabel = document.getElementById("heroSlideLabel");
  let heroCurrent = 0;
  let heroTimer = null;

  function showHeroSlide(index) {
    if (!heroSlides.length) return;
    heroCurrent = (index + heroSlides.length) % heroSlides.length;
    heroSlides.forEach(function (slide, slideIndex) {
      slide.classList.toggle("is-active", slideIndex === heroCurrent);
      slide.setAttribute("aria-hidden", slideIndex === heroCurrent ? "false" : "true");
    });
    heroDots.forEach(function (dot, dotIndex) {
      dot.classList.toggle("is-active", dotIndex === heroCurrent);
      dot.setAttribute("aria-selected", dotIndex === heroCurrent ? "true" : "false");
    });
    document.querySelectorAll(".hero-media-slide").forEach(function (media, mediaIndex) {
      media.classList.toggle("is-active", mediaIndex === heroCurrent);
    });
    const labels = ["01 / Brand Story", "02 / Brand Identity", "03 / Digital Experience"];
    if (heroLabel) heroLabel.textContent = labels[heroCurrent];
  }

  function stopHeroCarousel() {
    if (heroTimer) window.clearInterval(heroTimer);
    heroTimer = null;
  }

  function startHeroCarousel() {
    stopHeroCarousel();
    if (reduceMotion || document.hidden || !heroSlides.length) return;
    heroTimer = window.setInterval(function () { showHeroSlide(heroCurrent + 1); }, 6500);
  }

  if (hero && heroSlides.length) {
    heroPrev?.addEventListener("click", function () { showHeroSlide(heroCurrent - 1); startHeroCarousel(); });
    heroNext?.addEventListener("click", function () { showHeroSlide(heroCurrent + 1); startHeroCarousel(); });
    heroDots.forEach(function (dot) {
      dot.addEventListener("click", function () { showHeroSlide(Number(dot.dataset.heroDot)); startHeroCarousel(); });
    });
    hero.addEventListener("mouseenter", stopHeroCarousel);
    hero.addEventListener("mouseleave", startHeroCarousel);
    hero.addEventListener("focusin", stopHeroCarousel);
    hero.addEventListener("focusout", startHeroCarousel);
    document.addEventListener("visibilitychange", function () {
      document.hidden ? stopHeroCarousel() : startHeroCarousel();
    });
    showHeroSlide(0);
    startHeroCarousel();
  }

  /* ---------------------------------------------------
     8. INTERACTIVE HERO
  --------------------------------------------------- */
  const cinematicHero = document.querySelector(".hero--cinematic");
  if (cinematicHero && finePointer && !reduceMotion) {
    let heroFrame = 0;

    cinematicHero.addEventListener("pointermove", function (event) {
      if (heroFrame) return;
      heroFrame = window.requestAnimationFrame(function () {
        const rect = cinematicHero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        cinematicHero.style.setProperty("--hero-mx", (x * -12).toFixed(2) + "px");
        cinematicHero.style.setProperty("--hero-my", (y * -8).toFixed(2) + "px");
        cinematicHero.style.setProperty("--hero-orbit-x", (x * 26).toFixed(2) + "px");
        cinematicHero.style.setProperty("--hero-orbit-y", (y * 18).toFixed(2) + "px");
        cinematicHero.style.setProperty("--hero-orbit-r", ((x + y) * 5).toFixed(2) + "deg");
        heroFrame = 0;
      });
    });

    cinematicHero.addEventListener("pointerleave", function () {
      cinematicHero.style.setProperty("--hero-mx", "0px");
      cinematicHero.style.setProperty("--hero-my", "0px");
      cinematicHero.style.setProperty("--hero-orbit-x", "0px");
      cinematicHero.style.setProperty("--hero-orbit-y", "0px");
      cinematicHero.style.setProperty("--hero-orbit-r", "0deg");
    });
  }

  /* ---------------------------------------------------
     8. ABOUT IMAGE TILT
  --------------------------------------------------- */
  const aboutTilt = document.querySelector("[data-about-tilt]");
  if (aboutTilt && finePointer && !reduceMotion) {
    let tiltFrame = 0;

    aboutTilt.addEventListener("pointermove", function (event) {
      if (tiltFrame) return;
      tiltFrame = window.requestAnimationFrame(function () {
        const rect = aboutTilt.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (y * -10).toFixed(2);
        const rotateY = (x * 10).toFixed(2);

        aboutTilt.style.transform =
          "perspective(900px) rotateX(" + rotateX + "deg) rotateY(" +
          rotateY + "deg) scale3d(1.02, 1.02, 1.02)";
        tiltFrame = 0;
      });
    });

    aboutTilt.addEventListener("pointerleave", function () {
      if (tiltFrame) {
        window.cancelAnimationFrame(tiltFrame);
        tiltFrame = 0;
      }
      aboutTilt.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    });
  }

  /* ---------------------------------------------------
     8. CUSTOM CURSOR
  --------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    const cursor = document.getElementById("cursor");
    const follower = document.getElementById("cursorFollower");
    let mouseX = -100;
    let mouseY = -100;
    let fx = -100;
    let fy = -100;
    let followerFrame = 0;

    document.addEventListener("mousemove", function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.transform =
        "translate3d(" + mouseX + "px," + mouseY + "px,0)";
      if (!followerFrame) {
        followerFrame = window.requestAnimationFrame(followLoop);
      }
    });

    function followLoop() {
      fx += (mouseX - fx) * 0.16;
      fy += (mouseY - fy) * 0.16;
      follower.style.transform =
        "translate3d(" + fx.toFixed(2) + "px," + fy.toFixed(2) + "px,0)";
      if (Math.abs(mouseX - fx) + Math.abs(mouseY - fy) > 0.2) {
        followerFrame = window.requestAnimationFrame(followLoop);
      } else {
        followerFrame = 0;
      }
    }

    document
      .querySelectorAll("a, button, [data-cursor-hover], .work-image")
      .forEach(function (el) {
        el.addEventListener("mouseenter", function () {
          follower.classList.add("is-hover");
        });
        el.addEventListener("mouseleave", function () {
          follower.classList.remove("is-hover");
        });
      });
  }

  /* ---------------------------------------------------
     8. MAGNETIC BUTTONS
  --------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform =
          "translate(" + (x * 0.22).toFixed(1) + "px," + (y * 0.32).toFixed(1) + "px)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transform = "translate(0,0)";
      });
    });
  }

  /* ---------------------------------------------------
     8. HERO WAVE PARTICLES
  --------------------------------------------------- */
  const waveCanvas = document.getElementById("heroWave");
  if (waveCanvas && !reduceMotion) {
    const ctx = waveCanvas.getContext("2d");
    let waveWidth = 0;
    let waveHeight = 0;
    let waveDpr = 1;
    let waveFrame = 0;
    let waveActive = true;
    const mouse = { x: -1000, y: -1000, px: -1000, py: -1000, speed: 0 };

    function resizeWave() {
      const rect = cinematicHero?.getBoundingClientRect();
      if (!rect) return;
      waveWidth = rect.width;
      waveHeight = rect.height;
      waveDpr = Math.min(window.devicePixelRatio || 1, 2);
      waveCanvas.width = Math.round(waveWidth * waveDpr);
      waveCanvas.height = Math.round(waveHeight * waveDpr);
      waveCanvas.style.width = waveWidth + "px";
      waveCanvas.style.height = waveHeight + "px";
      ctx.setTransform(waveDpr, 0, 0, waveDpr, 0, 0);
    }

    function drawWave(time) {
      if (!waveActive) return;
      ctx.clearRect(0, 0, waveWidth, waveHeight);
      const spacingX = waveWidth < 700 ? 16 : 18;
      const spacingY = waveWidth < 700 ? 16 : 18;
      const t = time * 0.00018;

      for (let y = -20; y < waveHeight + 20; y += spacingY) {
        for (let x = -20; x < waveWidth + 20; x += spacingX) {
          const mx = x - mouse.x;
          const my = y - mouse.y;
          const distance = Math.sqrt(mx * mx + my * my);
          const influence = Math.max(0, 1 - distance / 190);
          const flow = Math.sin(x * 0.006 + t * 4.2 + y * 0.004) * 3.2;
          const ripple = influence * Math.sin(distance * 0.055 - t * 16) * 18;
          const speedPush = influence * mouse.speed * 0.5;
          const dx = (mx / (distance || 1)) * (ripple + speedPush);
          const dy = (my / (distance || 1)) * (ripple + speedPush);
          const px = x + dx + flow;
          const py = y + dy + Math.cos(y * 0.008 - t * 3) * 2;

          const alpha = 0.08 + influence * 0.34;
          const size = influence > 0.15 ? 1.25 : 0.72;
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 158, 98, ${alpha})`;
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      mouse.speed *= 0.94;
      waveFrame = window.requestAnimationFrame(drawWave);
    }

    cinematicHero?.addEventListener("pointermove", function (event) {
      const rect = cinematicHero.getBoundingClientRect();
      mouse.px = mouse.x;
      mouse.py = mouse.y;
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
      if (mouse.px > -500) {
        mouse.speed = Math.min(12, Math.hypot(mouse.x - mouse.px, mouse.y - mouse.py) * 0.45);
      }
    });

    cinematicHero?.addEventListener("pointerleave", function () {
      mouse.x = -1000;
      mouse.y = -1000;
      mouse.speed = 0;
    });

    const waveObserver = new IntersectionObserver(function (entries) {
      waveActive = entries[0].isIntersecting;
      if (waveActive && !waveFrame) waveFrame = window.requestAnimationFrame(drawWave);
      if (!waveActive && waveFrame) {
        window.cancelAnimationFrame(waveFrame);
        waveFrame = 0;
      }
    });
    waveObserver.observe(cinematicHero);

    window.addEventListener("resize", resizeWave);
    resizeWave();
    waveFrame = window.requestAnimationFrame(drawWave);
  }
})();