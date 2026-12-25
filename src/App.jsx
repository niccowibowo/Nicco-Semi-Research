import { lazy, Suspense, useEffect, useState } from "react";
import { Cursor, Footer, Navbar } from "./shared.jsx";
import SnowEffect from "./components/SnowEffect/SnowEffect.jsx";

const ROUTE_BY_FILENAME = {
  "works.html": "works",
  "about.html": "about",
  "contact.html": "contact",
  "journal.html": "journal",
  "article.html": "article",
  "project.html": "project",
};

const pageLoaders = {
  home: lazy(() => import("./pages/Home.jsx")),
  works: lazy(() => import("./pages/Works.jsx")),
  about: lazy(() => import("./pages/About.jsx")),
  contact: lazy(() => import("./pages/Contact.jsx")),
  journal: lazy(() => import("./pages/Journal.jsx")),
  article: lazy(() => import("./pages/Article.jsx")),
  project: lazy(() => import("./pages/Project.jsx")),
};

function getRoute() {
  const segments = window.location.pathname.split("/").filter(Boolean);
  const lastSegment = (segments.pop() || "").toLowerCase();
  return ROUTE_BY_FILENAME[lastSegment] ?? "home";
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = () => setReduced(mediaQuery.matches);

    handleChange();
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return reduced;
}

function RevealEffects({ routeKey, reducedMotion }) {
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return undefined;

    const revealElements = () => {
      main
        .querySelectorAll("[data-reveal], .reveal-words")
        .forEach((element) => element.classList.add("is-visible"));
    };

    if (!("IntersectionObserver" in window) || reducedMotion) {
      revealElements();
      return undefined;
    }

    const observed = new WeakSet();

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const parsedDelay = Number.parseInt(
            entry.target.dataset.delay || "0",
            10
          );
          const delay = Number.isNaN(parsedDelay) ? 0 : parsedDelay;

          entry.target.style.transitionDelay = `${delay * 90}ms`;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px",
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

    const startObserving = (element) => {
      if (observed.has(element)) return;
      observed.add(element);

      if (element.matches("[data-reveal]")) {
        revealObserver.observe(element);
      } else if (element.matches(".reveal-words")) {
        wordsObserver.observe(element);
      }
    };

    const observeTree = (node) => {
      if (!(node instanceof Element)) return;
      startObserving(node);
      node.querySelectorAll("[data-reveal], .reveal-words").forEach(startObserving);
    };

    observeTree(main);

    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach(observeTree);
      });
    });

    mutationObserver.observe(main, {
      childList: true,
      subtree: true,
    });

    return () => {
      mutationObserver.disconnect();
      revealObserver.disconnect();
      wordsObserver.disconnect();
    };
  }, [routeKey, reducedMotion]);

  return null;
}

export default function App() {
  const [route, setRoute] = useState(getRoute);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const handlePopState = () => setRoute(getRoute());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const Page = pageLoaders[route] ?? pageLoaders.home;

  const activePage =
    route === "article" ? "journal"
    : route === "project" ? "work"
    : route;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Cursor />

      <SnowEffect
        count={120}
        speed={1}
        interactionRadius={120}
        enabled={!reducedMotion}
      />

      <Navbar activePage={activePage} />

      <main id="main">
        <Suspense fallback={null}>
          <Page key={route} />
        </Suspense>
      </main>

      <Footer />

      <RevealEffects routeKey={route} reducedMotion={reducedMotion} />
    </>
  );
}
