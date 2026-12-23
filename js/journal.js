import { journalStories } from "./journal-data.js";

function renderJournalCards() {
  const grid = document.getElementById("journalGrid");
  const template = document.getElementById("journalCardTemplate");
  if (!grid || !template) return;

  grid.replaceChildren();
  journalStories.forEach((story) => {
    const card = template.content.firstElementChild.cloneNode(true);
    if (story.layout === "feature") card.classList.add("journal-card--feature");
    if (story.layout === "wide") card.classList.add("journal-card--wide");
    card.dataset.journalCategory = story.category;
    card.querySelectorAll("[data-journal-link]").forEach((link) => {
      link.href = "article.html?story=" + encodeURIComponent(story.id);
      if (link.classList.contains("journal-image")) {
        link.setAttribute("aria-label", "Baca " + story.title);
      } else {
        link.textContent = story.title;
      }
    });
    const image = card.querySelector("[data-journal-image]");
    image.src = story.image;
    image.alt = story.imageAlt;
    card.querySelector("[data-journal-category]").textContent = story.categoryLabel;
    const date = card.querySelector("[data-journal-date]");
    date.dateTime = story.datetime;
    date.textContent = story.date;
    card.querySelector("[data-journal-excerpt]").textContent = story.excerpt;
    grid.append(card);
  });

  const counts = {
    all: journalStories.length,
    design: journalStories.filter((story) => story.category === "design").length,
    process: journalStories.filter((story) => story.category === "process").length,
    news: journalStories.filter((story) => story.category === "news").length
  };
  Object.entries(counts).forEach(([key, count]) => {
    const countElement = document.querySelector('[data-filter-count="' + key + '"]');
    if (countElement) countElement.textContent = String(count).padStart(2, "0");
  });
}

export function initJournalFilter() {
  renderJournalCards();
  const buttons = Array.from(document.querySelectorAll("[data-journal-filter]"));
  const cards = Array.from(document.querySelectorAll("[data-journal-category]"));
  if (!buttons.length || !cards.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.journalFilter;
      buttons.forEach((item) => item.classList.toggle("is-active", item === button));
      cards.forEach((card) => {
        card.hidden = category !== "all" && card.dataset.journalCategory !== category;
      });
    });
  });
}

