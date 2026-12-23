import { journalStories } from "./journal-data.js";

export function initJournalDetail() {
  const detail = document.querySelector(".journal-detail");
  if (!detail) return;

  const params = new URLSearchParams(window.location.search);
  let storyId = params.get("story") || journalStories[0]?.id;
  let storyIndex = journalStories.findIndex((story) => story.id === storyId);
  if (storyIndex === -1) {
    storyIndex = 0;
    storyId = journalStories[0].id;
  }

  const story = journalStories[storyIndex];
  detail.querySelector("[data-journal-detail-category]").textContent = story.categoryLabel;
  detail.querySelector("[data-journal-detail-title]").textContent = story.title;
  detail.querySelector("[data-journal-detail-date]").textContent = story.date;
  detail.querySelector("[data-journal-detail-date]").dateTime = story.datetime;
  detail.querySelector("[data-journal-detail-read-time]").textContent = story.readTime;
  const image = detail.querySelector("[data-journal-detail-image]");
  image.src = story.image;
  image.alt = story.imageAlt;

  const body = detail.querySelector("[data-journal-detail-body]");
  body.replaceChildren();
  story.body.forEach((block) => {
    const element = document.createElement(block.type === "heading" ? "h3" : "p");
    element.textContent = block.text;
    body.append(element);
  });

  const previousIndex = (storyIndex - 1 + journalStories.length) % journalStories.length;
  const nextIndex = (storyIndex + 1) % journalStories.length;
  const previous = detail.querySelector("[data-journal-detail-prev]");
  const next = detail.querySelector("[data-journal-detail-next]");
  previous.href = "article.html?story=" + encodeURIComponent(journalStories[previousIndex].id);
  next.href = "article.html?story=" + encodeURIComponent(journalStories[nextIndex].id);
  previous.setAttribute("aria-label", "Artikel sebelumnya: " + journalStories[previousIndex].title);
  next.setAttribute("aria-label", "Artikel berikutnya: " + journalStories[nextIndex].title);
  document.title = story.title + " — NICCO® Journal";
}
