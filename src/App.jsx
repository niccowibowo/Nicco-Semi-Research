
import { lazy, Suspense, useEffect } from "react";
import { Cursor, Footer, Navbar } from "./shared.jsx";
import SnowEffect from "./components/SnowEffect/SnowEffect.jsx";

const pageLoaders = {
  home: lazy(() => import("./pages/Home.jsx")),
  works: lazy(() => import("./pages/Works.jsx")),
  about: lazy(() => import("./pages/About.jsx")),
  contact: lazy(() => import("./pages/Contact.jsx")),
  journal: lazy(() => import("./pages/Journal.jsx")),
  article: lazy(() => import("./pages/Article.jsx")),
  project: lazy(() => import("./pages/Project.jsx"))
};

function getRoute() {
  const filename = window.location.pathname.split("/").pop().toLowerCase();

  return filename === "works.html" ? "works"
    : filename === "about.html" ? "about"
    : filename === "contact.html" ? "contact"
    : filename === "journal.html" ? "journal"
    : filename === "article.html" ? "article"
    : filename === "project.html" ? "project"
    : "home";
}

function RevealEffects() {
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!("IntersectionObserver" in window) || reduceMotion) {
      document
        .querySelectorAll("[data-reveal], .reveal-words")
        .forEach((element) => element.classList.add("is-visible"));

      return undefined;
    }

    const observed = new WeakSet();

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const delay = Number.parseInt(
            entry.target.dataset.delay || "0",
            10
          );

          entry.target.style.transitionDelay = `${delay * 90}ms`;
          entry.target.classList.add("is-visible");

          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px"
      }
    );

    const wordsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );

    const observeTree = (node) => {
      if (!(node instanceof Element)) return;

      if (node.matches("[data-reveal]") && !observed.has(node)) {
        observed.add(node);
        revealObserver.observe(node);
      }

      if (node.matches(".reveal-words") && !observed.has(node)) {
        observed.add(node);
        wordsObserver.observe(node);
      }

      node.querySelectorAll("[data-reveal], .reveal-words")
        .forEach((element) => {
          if (observed.has(element)) return;

          observed.add(element);

          if (element.matches("[data-reveal]")) {
            revealObserver.observe(element);
          } else {
            wordsObserver.observe(element);
          }
        });
    };

    const main = document.getElementById("main");

    if (!main) return undefined;

    observeTree(main);

    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach(observeTree);
      });
    });

    mutationObserver.observe(main, {
      childList: true,
      subtree: true
    });

    return () => {
      mutationObserver.disconnect();
      revealObserver.disconnect();
      wordsObserver.disconnect();
    };
  }, []);

  return null;
}

export default function App() {
  const route = getRoute();
  const Page = pageLoaders[route];

  const activePage =
    route === "article" ? "journal"
    : route === "project" ? "work"
    : route;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {/* Global cursor */}
      <Cursor />

      {/* Global snow collision effect */}
      <SnowEffect
        count={120}
        speed={1}
        interactionRadius={120}
        enabled={true}
      />

      {/* Navigation */}
      <Navbar activePage={activePage} />

      {/* Page content */}
      <Suspense fallback={null}>
        <>
          <main id="main">
            <Page />
          </main>

          <Footer />
          <RevealEffects />
        </>
      </Suspense>
    </>
  );
}
