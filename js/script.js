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

  const [{ initNavbar }, { initFooter }, { initSelectedWorks }, { initProjectCarousel }, { initContactForm }, { initJournalFilter }] = await Promise.all([
    import("./navbar.js"),
    import("./footer.js"),
    import("./selected-works.js"),
    import("./project-carousel.js"),
    import("./contact.js"),
    import("./journal.js"),
  ]);
  initNavbar();
  initFooter();
  initSelectedWorks();
  initProjectCarousel();
  initContactForm();
  initJournalFilter();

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
     7. CUSTOM CURSOR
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
})();