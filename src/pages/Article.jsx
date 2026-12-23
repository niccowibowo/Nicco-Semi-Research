import { useEffect } from "react";
import { journalStories } from "../data.js";

export default function ArticlePage() {
  const params = new URLSearchParams(window.location.search);
  const found = journalStories.findIndex((story) => story.id === params.get("story"));
  const storyIndex = found < 0 ? 0 : found;
  const story = journalStories[storyIndex];
  const previous = journalStories[(storyIndex - 1 + journalStories.length) % journalStories.length];
  const next = journalStories[(storyIndex + 1) % journalStories.length];

  useEffect(() => {
    document.title = `${story.title} — NICCO® Journal`;
  }, [story.title]);

  return <section className="journal-detail-page" aria-label="Journal article">
    <div className="container">
      <article className="journal-detail">
        <header className="journal-detail-head">
          <a className="journal-detail-back" href="journal.html">← All journal</a>
          <p className="journal-detail-category">{story.categoryLabel}</p>
          <h1>{story.title}</h1>
          <div className="journal-detail-meta"><time dateTime={story.datetime}>{story.date}</time><span>{story.readTime}</span></div>
        </header>
        <img className="journal-detail-image" src={story.image} alt={story.imageAlt} />
        <div className="journal-detail-body">
          {story.body.map((block, index) => block.type === "heading" ? <h3 key={`${block.type}-${index}`}>{block.text}</h3> : <p key={`${block.type}-${index}`}>{block.text}</p>)}
        </div>
        <nav className="journal-detail-pagination" aria-label="Other journal articles">
          <a href={`article.html?story=${encodeURIComponent(previous.id)}`} aria-label={`Artikel sebelumnya: ${previous.title}`}>← Previous</a>
          <a href={`article.html?story=${encodeURIComponent(next.id)}`} aria-label={`Artikel berikutnya: ${next.title}`}>Next →</a>
        </nav>
      </article>
    </div>
  </section>;
}
