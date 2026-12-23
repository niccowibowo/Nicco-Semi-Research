export function initNavbar() {
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  if (!header || !menuToggle || !mobileMenu) return;

  const pageName = window.location.pathname.split("/").pop().toLowerCase() || "index.html";
  let activePage = "home";

  if (pageName === "works.html" || pageName === "project.html") activePage = "work";
  else if (pageName === "about.html") activePage = "about";
  else if (pageName === "journal.html" || pageName === "article.html") activePage = "journal";
  else if (pageName === "contact.html") activePage = "contact";

  document.querySelectorAll(".nav-links a, .mobile-menu-inner a").forEach(function (link) {
    const href = link.getAttribute("href") || "";
    let key = "";

    if (href.includes("#home") || href === "index.html") key = "home";
    else if (href.includes("works.html") || href.includes("project.html")) key = "work";
    else if (href.includes("about.html")) key = "about";
    else if (href.includes("journal.html") || href.includes("article.html")) key = "journal";
    else if (href.includes("contact.html")) key = "contact";

    if (key === activePage) {
      link.classList.add("is-active");
      link.setAttribute("aria-current", "page");

      const mobileItem = link.closest("li");
      if (mobileItem) mobileItem.classList.add("is-active");
    } else {
      link.classList.remove("is-active");
      link.removeAttribute("aria-current");
    }
  });

  let scrollTicking = false;

  function updateHeader() {
    header.classList.toggle("scrolled", window.scrollY > 80);
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateHeader);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateHeader();

  function setMenu(open) {
    menuToggle.classList.toggle("is-open", open);
    mobileMenu.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("menu-open", open);
  }

  menuToggle.addEventListener("click", function () {
    setMenu(!mobileMenu.classList.contains("is-open"));
  });

  mobileMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setMenu(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setMenu(false);
  });
}