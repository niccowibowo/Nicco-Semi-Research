export function initProjectCarousel() {
  const carousel = document.getElementById("projectCarousel");
  if (!carousel) return;

  const projects = {
    sirobot: {
      title: "SIROBOT", category: "Digital Experience / Web Development", year: "2024",
      summary: "A community-focused digital platform that brings robotics education, organizational information, and student activity together in one clear ecosystem.",
      youtubeUrl: "https://www.youtube.com/watch?v=wzk_fX4FR78",
      facts: [["Client", "UKM Robotika POLIJE"], ["Year", "2024"], ["Role", "UX, UI, Development"], ["Scope", "Web Platform"]],
      images: [
        ["assets/img/Modul.jpg", "SIROBOT edu Module"],
        ["assets/img/Thumbnail Youtube.png", "SIROBOT mobile all experience"],
        ["assets/img/All character.png", "SIROBOT character designsgt"],
        ["assets/img/Macbook_Mockup_1.png", "SIROBOT Mockup on Macbook"],
        { youtubeId: "wzk_fX4FR78", alt: "SIROBOT project video on YouTube" }
      ]
    },
    lokarupa: {
      title: "LOKARUPA", category: "Creative Branding / Visual Identity", year: "2024",
      summary: "An expressive visual identity for a creative practice, built from modular typography, a tactile editorial grid, and a bold flexible color system.",
      facts: [["Client", "LOKARUPA Studio"], ["Year", "2024"], ["Role", "Strategy, Identity, Art Direction"], ["Scope", "Brand System"]],
      images: [
        ["https://picsum.photos/seed/lokarupa-logo/1600/1100", "LOKARUPA logo identity"],
        ["https://picsum.photos/seed/lokarupa-print/1600/1100", "LOKARUPA print applications"],
        ["https://picsum.photos/seed/lokarupa-packaging/1600/1100", "LOKARUPA packaging system"],
        ["https://picsum.photos/seed/lokarupa-social/1600/1100", "LOKARUPA social visual language"]
      ]
    },
    jdn: {
      title: "JAVA DIGITAL NUSANTARA", category: "UI/UX Design / Web Experience", year: "2025",
      summary: "A scalable digital service experience shaped around clear information hierarchy, intuitive navigation, and an accessible component system.",
      facts: [["Client", "Java Digital Nusantara"], ["Year", "2025"], ["Role", "Research, UX, Interface Design"], ["Scope", "Digital Service"]],
      images: [
        ["https://picsum.photos/seed/jdn-home/1600/1100", "Java Digital Nusantara landing page"],
        ["https://picsum.photos/seed/jdn-service/1600/1100", "Java Digital Nusantara service page"],
        ["https://picsum.photos/seed/jdn-mobile/1600/1100", "Java Digital Nusantara mobile interface"],
        ["https://picsum.photos/seed/jdn-ui/1600/1100", "Java Digital Nusantara component system"]
      ]
    },
    experimental: {
      title: "EXPERIMENTAL WORKS", category: "Creative Exploration", year: "2025",
      summary: "A continuing archive of visual experiments investigating typography, motion, texture, and playful interactions through creative coding.",
      facts: [["Client", "Personal Exploration"], ["Year", "2025"], ["Role", "Design, Motion, Code"], ["Scope", "Digital Artwork"]],
      images: [
        ["https://picsum.photos/seed/experimental-type/1600/1100", "Experimental typography study"],
        ["https://picsum.photos/seed/experimental-motion/1600/1100", "Experimental motion graphic"],
        ["https://picsum.photos/seed/experimental-code/1600/1100", "Generative artwork"],
        ["https://picsum.photos/seed/experimental-poster/1600/1100", "Experimental poster series"]
      ]
    }
  };

  const keys = Object.keys(projects);
  const params = new URLSearchParams(window.location.search);
  let key = params.get("project") || "sirobot";
  if (!projects[key]) key = "sirobot";
  const project = projects[key];

  document.getElementById("projectStatus").textContent = `Case Study / ${String(keys.indexOf(key) + 1).padStart(2, "0")}—04`;
  document.getElementById("projectCategory").textContent = project.category;
  document.getElementById("projectTitle").textContent = project.title;
  document.getElementById("projectSummary").textContent = project.summary;
  const youtubeLink = document.getElementById("projectYoutube");
  if (project.youtubeUrl) {
    youtubeLink.href = project.youtubeUrl;
    youtubeLink.hidden = false;
  } else {
    youtubeLink.hidden = true;
  }
  document.getElementById("projectFacts").innerHTML = project.facts
    .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("");
  document.title = `${project.title} — NICCO® Project`;

  const track = document.getElementById("projectGalleryTrack");
  const dots = document.getElementById("galleryDots");
  track.innerHTML = project.images.map((media, index) => {
    const isVideo = !Array.isArray(media) && media.youtubeId;
    const src = isVideo ? "" : media[0];
    const alt = isVideo ? media.alt : media[1];
    const content = isVideo
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${media.youtubeId}" title="${alt}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`
      : `<img src="${src}" alt="${alt}" loading="${index === 0 ? "eager" : "lazy"}" />`;
    const label = isVideo ? "Project video" : "Project image";
    const caption = isVideo ? "" : `<figcaption><span>${String(index + 1).padStart(2, "0")}</span> ${alt}</figcaption>`;
    return `
      <figure class="project-gallery-slide${isVideo ? " project-gallery-slide--video" : ""}" aria-label="${label} ${index + 1} of ${project.images.length}">
        ${content}
        ${caption}
      </figure>`;
  }).join("");
  dots.innerHTML = project.images.map((media, index) => {
    const isVideo = !Array.isArray(media) && media.youtubeId;
    return `
      <button type="button" data-gallery-slide="${index}" aria-label="Show ${isVideo ? "video" : "image"} ${index + 1}" tabindex="${index === 0 ? "0" : "-1"}">${String(index + 1).padStart(2, "0")}</button>`;
  }).join("");

  const slides = Array.from(track.querySelectorAll(".project-gallery-slide"));
  const dotButtons = Array.from(dots.querySelectorAll("button"));
  const prev = carousel.querySelector("[data-gallery-prev]");
  const next = carousel.querySelector("[data-gallery-next]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0;
  let timer = null;

  track.style.width = `${slides.length * 100}%`;
  slides.forEach((slide) => {
    slide.style.flex = `0 0 ${100 / slides.length}%`;
  });

  function show(index) {
    current = (index + slides.length) % slides.length;
    const slideWidth = slides[current].getBoundingClientRect().width;
    track.style.transform = `translate3d(-${current * slideWidth}px, 0, 0)`;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === current));
    dotButtons.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === current);
      dot.setAttribute("aria-selected", i === current ? "true" : "false");
      dot.tabIndex = i === current ? 0 : -1;
    });
  }

  function stopAuto() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }

  function startAuto() {
    stopAuto();
    if (reduceMotion || document.hidden || project.images.some((media) => !Array.isArray(media) && media.youtubeId)) return;
    timer = window.setInterval(() => show(current + 1), 5000);
  }

  prev.addEventListener("click", () => { show(current - 1); startAuto(); });
  next.addEventListener("click", () => { show(current + 1); startAuto(); });
  dotButtons.forEach((dot) => dot.addEventListener("click", () => { show(Number(dot.dataset.gallerySlide)); startAuto(); }));

  carousel.addEventListener("mouseenter", stopAuto);
  carousel.addEventListener("mouseleave", startAuto);
  carousel.addEventListener("focusin", stopAuto);
  carousel.addEventListener("focusout", startAuto);
  document.addEventListener("visibilitychange", () => document.hidden ? stopAuto() : startAuto());
  window.addEventListener("resize", () => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => show(current));
    });
  }, { passive: true });

  let touchStartX = 0;
  track.addEventListener("touchstart", (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 45) show(current + (distance < 0 ? 1 : -1));
    startAuto();
  }, { passive: true });

  const index = keys.indexOf(key);
  const previousKey = keys[(index - 1 + keys.length) % keys.length];
  const nextKey = keys[(index + 1) % keys.length];
  const previousLink = carousel.querySelector("[data-prev-project]");
  const nextLink = carousel.querySelector("[data-next-project]");
  previousLink.href = `project.html?project=${previousKey}`;
  nextLink.href = `project.html?project=${nextKey}`;
  previousLink.querySelector("span")?.remove();

  show(0);
  startAuto();
}
