// Listados en fichas (Proyectos y Experiencia laboral): búsqueda, orden y bandas alternas.
(function () {
  const list = document.querySelector("ol.entries");
  if (!list) return;

  const searchInput = document.querySelector(".toolbar input[type=search]");
  const sortGroup = document.querySelector(".sort-options");
  const emptyMsg = document.querySelector("p.empty");
  const entries = Array.from(list.querySelectorAll(".entry"));
  let order = "newest";

  const DIACRITICS = /[̀-ͯ]/g;

  function normalize(value) {
    return (value || "").toLowerCase().normalize("NFD").replace(DIACRITICS, "");
  }

  // Alterna crema / arena según el orden visible, aunque haya filtros
  function stripe() {
    let i = 0;
    entries.forEach((entry) => {
      if (entry.hidden) return;
      entry.classList.toggle("is-alt", i % 2 === 1);
      i += 1;
    });
  }

  function applySort() {
    // data-start en formato AAAA-MM; vacío = sin fecha, va al final.
    const ordered = entries.slice().sort((a, b) => {
      const ka = a.dataset.start || "";
      const kb = b.dataset.start || "";
      if (ka === kb) return 0;
      if (!ka) return 1;
      if (!kb) return -1;
      const cmp = ka < kb ? -1 : 1;
      return order === "oldest" ? cmp : -cmp;
    });
    ordered.forEach((entry) => list.appendChild(entry));
    stripe();
  }

  function applyFilter() {
    const query = normalize(searchInput && searchInput.value.trim());
    let visible = 0;

    entries.forEach((entry) => {
      const haystack = normalize(entry.textContent + " " + (entry.dataset.keywords || ""));
      const match = !query || haystack.includes(query);
      entry.hidden = !match;
      if (match) visible += 1;
    });

    if (emptyMsg) emptyMsg.hidden = visible !== 0;
    stripe();
  }

  if (searchInput) searchInput.addEventListener("input", applyFilter);

  if (sortGroup) {
    sortGroup.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-sort]");
      if (!button) return;
      order = button.dataset.sort;
      sortGroup.querySelectorAll("button[data-sort]").forEach((b) => {
        b.setAttribute("aria-pressed", String(b === button));
      });
      applySort();
    });
  }

  applySort();
  applyFilter();
})();
