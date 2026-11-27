// Doplní ke kartám chování, aby v HTML stačilo jen vyplnit href.
document.addEventListener("DOMContentLoaded", () => {
  const missing = [];

  document.querySelectorAll(".card").forEach((card) => {
    const links = [...card.querySelectorAll("h2 a")];
    const filled = links.filter((a) => a.getAttribute("href")?.trim());

    // Externí odkazy otevírat v nové záložce.
    filled.forEach((a) => {
      if (a.host && a.host !== location.host) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
    });

    // Prázdný odkaz → nekliká se, karta dostane štítek „odkaz doplnit".
    links
      .filter((a) => !filled.includes(a))
      .forEach((a) => {
        a.removeAttribute("href");
        missing.push(a.textContent.trim());
      });

    if (filled.length === 0) {
      card.classList.add("is-missing");
      const badge = document.createElement("span");
      badge.className = "missing-badge";
      badge.textContent = "odkaz doplnit";
      card.append(badge);
      return;
    }

    // Pod popis vypíše domény (např. „soc.cz ↗").
    const domains = [...new Set(filled.map((a) => a.hostname.replace(/^www\./, "")))];
    const domain = document.createElement("span");
    domain.className = "domain";
    domain.textContent = domains.join(" · ") + " ↗";
    card.append(domain);
  });

  if (missing.length) {
    console.warn("Chybí odkaz u:", missing);
  }

  // Vyvážená mřížka pro každý seznam karet.
  document.querySelectorAll(".cards").forEach((list) => {
    layoutCards(list);
    new ResizeObserver(() => layoutCards(list)).observe(list);
  });
});

// Vybere počet sloupců tak, aby se vešly a v posledním řádku zbylo
// co nejméně prázdných míst; neúplný poslední řádek pak vycentruje.
function layoutCards(list) {
  const cards = [...list.children].filter((el) => el.matches(".card"));
  const n = cards.length;
  if (!n) return;

  const maxCols = Number(list.dataset.maxCols) || 4;
  const minWidth = Number(list.dataset.minWidth) || 260;
  const gap = parseFloat(getComputedStyle(list).columnGap) || 0;

  // Kolik sloupců se fyzicky vejde.
  const fit = Math.max(1, Math.min(
    maxCols,
    Math.floor((list.clientWidth + gap) / (minWidth + gap)),
  ));

  // Při 4+ sloupcích zkusit i o jeden méně, pokud to dá plnější poslední řádek.
  // (13 karet: 4 sloupce = 3 díry, 3 sloupce = 2 díry → 3 sloupce.)
  // Skupina, která se vejde do jednoho řádku, drží plný počet sloupců,
  // aby měly karty stejnou šířku jako v ostatních skupinách.
  const candidates = fit >= 4 && n > fit ? [fit, fit - 1] : [fit];
  const holes = (c) => (c - (n % c)) % c;
  const cols = candidates.reduce((best, c) => (holes(c) < holes(best) ? c : best));

  list.classList.add("is-balanced");
  list.style.setProperty("--cols", cols);

  cards.forEach((card) => card.classList.remove("row-start"));
  const rest = n % cols;
  if (rest) {
    const first = cards[n - rest];
    first.classList.add("row-start");
    // Mřížka má 2 poloviny na sloupec → posun o (cols - rest) polovin = vycentrováno.
    first.style.setProperty("--start", cols - rest + 1);
  }
}
