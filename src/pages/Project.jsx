
import { useEffect, useMemo, useState } from "react";
import { projects } from "../data.js";

export default function ProjectPage() {
  const projectIndex = projects.findIndex(
    (item) =>
      item.id === new URLSearchParams(window.location.search).get("project")
  );

  const index = projectIndex < 0 ? 0 : projectIndex;
  const project = projects[index];
  const media = project.media || [];

  // Deteksi video YouTube maupun MP4
  const hasVideo = media.some(
    (item) =>
      item.youtubeId ||
      item.type === "video" ||
      item.src?.toLowerCase().split("?")[0].endsWith(".mp4")
  );

  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStart, setTouchStart] = useState(null);

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const previous =
    projects[(index - 1 + projects.length) % projects.length];

  const next = projects[(index + 1) % projects.length];

  const status = useMemo(
    () =>
      `Case Study / ${String(index + 1).padStart(2, "0")}—${String(
        projects.length
      ).padStart(2, "0")}`,
    [index]
  );

  useEffect(() => {
    document.title = `${project.title} — NICCO® Project`;
  }, [project.title]);

  useEffect(() => {
    if (paused || reduceMotion || hasVideo || media.length < 2) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setCurrent((slide) => (slide + 1) % media.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [paused, reduceMotion, hasVideo, media.length]);

  // Reset carousel ketika proyek berubah
  useEffect(() => {
    setCurrent(0);
  }, [project.id]);

  const show = (step) => {
    setCurrent((slide) => (slide + step + media.length) % media.length);
  };

  // Deteksi jenis media
  const isVideo = (item) =>
    item.type === "video" ||
    item.src?.toLowerCase().split("?")[0].endsWith(".mp4");

  return (
    <section
      className="project-page"
      id="projectCarousel"
      aria-label="Portfolio project details"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
    >
      <div className="project-shell">
        <header className="project-page-head">
          <a className="project-back" href="works.html">
            ← All projects
          </a>
          <span className="project-status">{status}</span>
        </header>

        <div className="project-layout">
          <div className="project-gallery">
            <div
              className="project-gallery-track"
              style={{
                width: `${media.length * 100}%`,
                transform: `translate3d(-${
                  current * (100 / media.length)
                }%, 0, 0)`,
              }}
              onTouchStart={(event) =>
                setTouchStart(event.changedTouches[0].clientX)
              }
              onTouchEnd={(event) => {
                if (touchStart === null) return;

                const distance =
                  event.changedTouches[0].clientX - touchStart;

                if (Math.abs(distance) > 45) {
                  show(distance < 0 ? 1 : -1);
                }

                setTouchStart(null);
              }}
            >
              {media.map((item, mediaIndex) => {
                const video = isVideo(item);

                return (
                  <figure
                    className={`project-gallery-slide${
                      item.youtubeId || video
                        ? " project-gallery-slide--video"
                        : ""
                    }`}
                    style={{
                      flex: `0 0 ${100 / media.length}%`,
                    }}
                    aria-label={`${
                      item.youtubeId || video
                        ? "Project video"
                        : "Project image"
                    } ${mediaIndex + 1} of ${media.length}`}
                    key={item.youtubeId || item.src}
                  >
                    {item.youtubeId ? (
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}`}
                        title={item.alt}
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : video ? (
                      <video
                        src={item.src}
                        title={item.alt}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                      />
                    ) : (
                      <img
                        src={item.src}
                        alt={item.alt}
                        loading={mediaIndex === 0 ? "eager" : "lazy"}
                      />
                    )}

                    {!item.youtubeId && (
                      <figcaption>
                        <span>
                          {String(mediaIndex + 1).padStart(2, "0")}
                        </span>{" "}
                        {item.alt}
                      </figcaption>
                    )}
                  </figure>
                );
              })}
            </div>

            <div className="gallery-controls">
              <button
                className="carousel-arrow"
                type="button"
                aria-label="Previous image"
                onClick={() => show(-1)}
              >
                ←
              </button>

              <div
                className="gallery-dots"
                role="tablist"
                aria-label="Choose project image"
              >
                {media.map((item, mediaIndex) => (
                  <button
                    type="button"
                    role="tab"
                    className={
                      current === mediaIndex ? "is-active" : ""
                    }
                    aria-selected={current === mediaIndex}
                    aria-label={`Show ${
                      item.youtubeId || isVideo(item)
                        ? "video"
                        : "image"
                    } ${mediaIndex + 1}`}
                    key={item.youtubeId || item.src}
                    onClick={() => setCurrent(mediaIndex)}
                  >
                    {String(mediaIndex + 1).padStart(2, "0")}
                  </button>
                ))}
              </div>

              <button
                className="carousel-arrow"
                type="button"
                aria-label="Next image"
                onClick={() => show(1)}
              >
                →
              </button>
            </div>
          </div>

          <aside className="project-detail">
            <div>
              <p className="project-category">{project.category}</p>
              <h1>{project.title}</h1>
              <p className="project-summary">{project.summary}</p>

              {project.youtubeUrl && (
                <a
                  className="project-youtube"
                  href={project.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Watch on YouTube <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>

            <dl className="project-facts">
              {project.facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <nav
          className="project-pagination"
          aria-label="Other projects"
        >
          <a href={`project.html?project=${previous.id}`}>
            ← Previous
          </a>
          <a href={`project.html?project=${next.id}`}>
            Next →
          </a>
        </nav>
      </div>
    </section>
  );
}
