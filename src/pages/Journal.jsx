import { useState } from "react";
import { journalStories } from "../data.js";

const categories = ["all", "design", "process", "news"];
const categoryLabels = { all: "All", design: "Design", process: "Process", news: "News" };

export default function JournalPage() {
  const [filter, setFilter] = useState("all");
  const visibleStories = journalStories.filter((story) => filter === "all" || story.category === filter);

  return <section className="journal-page" aria-labelledby="journalTitle">
    <div className="container">
      <header className="journal-head">
        <div><p className="journal-label">Journal / Notes &amp; News</p><h1 id="journalTitle">Ideas in <em>progress.</em></h1></div>
        <p className="journal-intro">Catatan tentang proses kreatif, budaya visual, teknologi, dan perkembangan terbaru dari studio NICCO®.</p>
      </header>
      <div className="journal-toolbar" aria-label="Filter journal">
        {categories.map((category) => <button className={`journal-filter${filter === category ? " is-active" : ""}`} type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>
          {categoryLabels[category]} <span>{String(category === "all" ? journalStories.length : journalStories.filter((story) => story.category === category).length).padStart(2, "0")}</span>
        </button>)}
      </div>
      <div className="journal-grid">
        {visibleStories.map((story) => <article className={`journal-card${story.layout === "feature" ? " journal-card--feature" : ""}${story.layout === "wide" ? " journal-card--wide" : ""}`} data-journal-category={story.category} data-reveal key={story.id}>
          <a className="journal-image" href={`article.html?story=${encodeURIComponent(story.id)}`} aria-label={`Read ${story.title}`}>
            <img src={story.image} alt={story.imageAlt} loading="lazy" /><span className="journal-arrow" aria-hidden="true">↗</span>
          </a>
          <div className="journal-meta"><span>{story.categoryLabel}</span><time dateTime={story.datetime}>{story.date}</time></div>
          <h2><a href={`article.html?story=${encodeURIComponent(story.id)}`}>{story.title}</a></h2>
          <p>{story.excerpt}</p>
        </article>)}
      </div>
      <aside className="journal-newsletter" aria-label="Journal newsletter">
        <p>Occasional notes on design, process, and new work.</p><a href="contact.html">Join the conversation ↗</a>
      </aside>
    </div>
  </section>;
}
