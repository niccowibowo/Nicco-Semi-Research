export function initJournalFilter() {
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
