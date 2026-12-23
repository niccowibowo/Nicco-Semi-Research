export function initSelectedWorks() {
  const grid = document.querySelector(".works-grid");
  const sortControl = document.getElementById("workSort");
  const industryControl = document.getElementById("industryFilter");
  const serviceControl = document.getElementById("serviceFilter");
  const count = document.getElementById("workCount");
  if (!grid || !sortControl || !industryControl || !serviceControl) return;

  const positionClasses = ["work-item--a", "work-item--b", "work-item--c", "work-item--d"];
  const items = Array.from(grid.querySelectorAll(".work-item"));

  items.forEach(function (item, index) {
    item.dataset.originalOrder = String(index);
  });

  function updateWorks() {
    const industry = industryControl.value;
    const service = serviceControl.value;
    const direction = sortControl.value === "desc" ? -1 : 1;

    const visibleItems = items.filter(function (item) {
      const industryMatch = industry === "all" || item.dataset.industry === industry;
      const services = (item.dataset.services || "").split(/\s+/);
      const serviceMatch = service === "all" || services.includes(service);
      const matches = industryMatch && serviceMatch;
      item.hidden = !matches;
      item.classList.toggle("is-filtered", !matches);
      return matches;
    });

    visibleItems.sort(function (first, second) {
      const firstYear = Number(first.querySelector(".work-year")?.textContent);
      const secondYear = Number(second.querySelector(".work-year")?.textContent);
      const yearDifference = (firstYear - secondYear) * direction;
      return yearDifference || Number(first.dataset.originalOrder) - Number(second.dataset.originalOrder);
    });

    visibleItems.forEach(function (item, index) {
      positionClasses.forEach(function (className) {
        item.classList.remove(className);
      });
      if (positionClasses[index]) item.classList.add(positionClasses[index]);
      grid.appendChild(item);
    });

    items.filter((item) => item.hidden).forEach((item) => grid.appendChild(item));
    if (count) count.textContent = `(${String(visibleItems.length).padStart(2, "0")})`;
  }

  sortControl.addEventListener("change", updateWorks);
  industryControl.addEventListener("change", updateWorks);
  serviceControl.addEventListener("change", updateWorks);
  updateWorks();
}