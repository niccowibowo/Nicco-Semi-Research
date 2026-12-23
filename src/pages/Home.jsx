import { useEffect, useState } from "react";
import { AboutSection, SelectedWorks } from "../shared.jsx";

const heroSlides = [
  {
    kicker: "Independent Creative Studio · Indonesia · Est. 2024",
    headline: <>We build <em>websites,</em><br />for brands ready to grow.</>,
    intro: "For founders and companies across industries — from creative practice to technology, culture, and commerce. Strategy-led, art-driven, and built from first brief to final experience.",
    action: ["Book a Call", "contact.html"]
  },
  {
    kicker: "Strategy · Identity · Systems",
    headline: <>We shape <em>identities</em><br />people understand at once.</>,
    intro: "Clear positioning becomes a visual language. We create brand systems that stay recognisable from a first impression to every detail that follows.",
    action: ["Explore Identity", "works.html#work"]
  },
  {
    kicker: "Digital · Motion · Experience",
    headline: <>We make <em>brands move</em><br />across every screen.</>,
    intro: "Digital experiences should feel alive, but never confused. We combine interface, interaction, motion, and craft into products with a clear point of view.",
    action: ["View Digital Work", "works.html#work"]
  }
];

const heroImages = [
  "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=2200&q=88",
  "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2200&q=88",
  "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=2200&q=88"
];
const services = ["Graphic Design", "Brand Identity", "UI/UX Design", "Web Development", "Creative Coding", "Digital Experience", "Motion & Visual Design"];

function Hero() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (paused || reduceMotion) return undefined;
    const timer = window.setInterval(() => setCurrent((index) => (index + 1) % heroSlides.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  const changeSlide = (direction) => setCurrent((index) => (index + direction + heroSlides.length) % heroSlides.length);

  return <section id="home" className="hero hero--cinematic" aria-label="NICCO creative studio introduction" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
  }}>
    <div className="hero-media" aria-hidden="true">
      {heroImages.map((image, index) => <div className={`hero-media-slide${index === current ? " is-active" : ""}`} style={{ "--hero-image": index === current ? `url("${image}")` : "none" }} key={image} />)}
    </div>
    <div className="hero-media-overlay" aria-hidden="true" />
    <div className="hero-reference">
      <div className="hero-slide-track">
        {heroSlides.map((slide, index) => <article className={`hero-slide${index === current ? " is-active" : ""}`} aria-hidden={index !== current} key={slide.kicker}>
          <p className="hero-reference-kicker">{slide.kicker}</p>
          <h1 className="hero-reference-title">{slide.headline}</h1>
          <p className="hero-reference-intro">{slide.intro}</p>
          <div className="hero-reference-actions"><a href={slide.action[1]} className="hero-call">{slide.action[0]} <span aria-hidden="true">↗</span></a></div>
        </article>)}
      </div>
      <div className="hero-carousel-controls" aria-label="Hero carousel controls">
        <button type="button" aria-label="Previous hero slide" onClick={() => changeSlide(-1)}>←</button>
        <div className="hero-carousel-dots" role="tablist" aria-label="Choose hero slide">
          {heroSlides.map((_, index) => <button type="button" role="tab" className={index === current ? "is-active" : ""} aria-selected={index === current} aria-label={`Show slide ${index + 1}`} key={index} onClick={() => setCurrent(index)}>{String(index + 1).padStart(2, "0")}</button>)}
        </div>
        <button type="button" aria-label="Next hero slide" onClick={() => changeSlide(1)}>→</button>
      </div>
    </div>
    <div className="hero-reference-meta">
      <span>{String(current + 1).padStart(2, "0")} / {["Brand Story", "Brand Identity", "Digital Experience"][current]}</span>
      <span>Scroll to explore ↓</span>
    </div>
  </section>;
}

function Marquee() {
  const items = [...services, ...services];
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">
    {items.map((service, index) => <span className={index % services.length ? "" : "marquee-item"} key={`${service}-${index}`}>{service}<span className="mdot"> ✳ </span></span>)}
  </div></div>;
}

function ContactCallout() {
  return <section id="contact" className="section contact">
    <div className="container">
      <div className="section-head">
        <span className="section-label" data-reveal>Contact</span><span className="section-count" data-reveal data-delay="1">(01)</span>
      </div>
      <h1 className="contact-title reveal-words">
        <span className="line"><span className="word" style={{ "--d": ".05s" }}><span>Have</span></span><span className="word" style={{ "--d": ".1s" }}><span>an</span></span><span className="word" style={{ "--d": ".15s" }}><span>Idea?</span></span></span>
        <span className="line"><span className="word" style={{ "--d": ".22s" }}><span>Let&apos;s</span></span><span className="word" style={{ "--d": ".27s" }}><span>Make</span></span><span className="word" style={{ "--d": ".32s" }}><span>It</span></span><span className="word" style={{ "--d": ".37s" }}><span><em>Happen.</em></span></span></span>
      </h1>
      <div className="contact-grid">
        <a href="contact.html" className="contact-cta" data-magnetic data-reveal data-delay="1">Start a Conversation <span aria-hidden="true">↗</span></a>
        <div className="contact-links" data-reveal data-delay="2">
          <a href="mailto:niccowibowo0@gmail.com">niccowibowo0@gmail.com</a>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </div>
    </div>
  </section>;
}

export default function HomePage() {
  return <>
    <Hero />
    <Marquee />
    <SelectedWorks />
    <AboutSection />
    <ContactCallout />
  </>;
}
