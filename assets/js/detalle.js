// Páginas de detalle (proyectos y UAL Trace).

// La captura de la cabecera se amplía al hacer clic.
(function () {
  const trigger = document.querySelector(".hero-figure .zoom");
  if (!trigger) return;

  const source = trigger.querySelector("img");
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.innerHTML =
    '<button type="button" class="lightbox-close">×</button><img alt="" />';
  document.body.appendChild(dialog);

  const closeBtn = dialog.querySelector(".lightbox-close");
  const image = dialog.querySelector("img");

  trigger.addEventListener("click", () => {
    const dict = TRANSLATIONS[document.documentElement.lang] || {};
    closeBtn.setAttribute("aria-label", dict["zoom.close"] || "Cerrar imagen ampliada");
    image.src = source.currentSrc || source.src;
    image.alt = source.alt;
    dialog.showModal();
  });

  // Cualquier clic (imagen, fondo o botón) cierra; Esc lo gestiona el propio <dialog>.
  dialog.addEventListener("click", () => dialog.close());
})();

// Listas numeradas: la primera frase de cada punto, si es corta, se resalta como título.
// No cambia el texto, solo lo separa; se repite cada vez que se traduce la página.
(function () {
  const MAX_TITLE = 60;
  // Punto + espacio tras una palabra de 3+ letras (evita "p. ej.") o tras ")"
  const SENTENCE_END = /(?:[A-Za-zÀ-ÿ0-9]{3,}|\))\.\s/;
  // Nombre técnico + dos puntos al inicio, p. ej. "authenticationService (/auth): …"
  const CODE_LABEL = /^([A-Za-z][\w.-]*(?: \([^)]*\))?):\s/;

  function splitTitles() {
    document.querySelectorAll(".items > li").forEach((li) => {
      if (li.dataset.split === "done") return;
      // Si el punto ya trae su título en negrita (UAL Trace), se usa ese.
      if (li.firstElementChild && li.firstElementChild.tagName === "STRONG" &&
          li.textContent.trim().startsWith(li.firstElementChild.textContent.trim())) {
        li.firstElementChild.classList.add("item-title");
        li.dataset.split = "done";
        return;
      }
      if (li.children.length) return;

      const text = li.textContent.trim();

      const code = text.match(CODE_LABEL);
      if (code) {
        const label = document.createElement("code");
        label.className = "item-code";
        label.textContent = code[1];
        li.textContent = text.slice(code[1].length);
        li.prepend(label);
        li.dataset.split = "done";
        return;
      }

      const match = text.match(SENTENCE_END);
      if (!match) return;
      const cut = match.index + match[0].length - 1;
      const title = text.slice(0, cut).trim();
      const rest = text.slice(cut).trim();
      if (!rest || title.length > MAX_TITLE) return;

      const strong = document.createElement("strong");
      strong.className = "item-title";
      strong.textContent = title;
      li.textContent = " " + rest;
      li.prepend(strong);
      li.dataset.split = "done";
    });
  }

  splitTitles();
  // script.js vuelve a escribir los textos al cambiar de idioma
  document.addEventListener("i18n:applied", () => {
    document.querySelectorAll(".items > li[data-split]").forEach((li) => delete li.dataset.split);
    splitTitles();
  });
})();

// Índice lateral: marca la sección que se está leyendo.
(function () {
  const links = Array.from(document.querySelectorAll(".doc-toc a[href^='#']"));
  if (!links.length || !("IntersectionObserver" in window)) return;

  const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const visible = new Set();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
      // La primera sección visible en orden del documento es la actual
      const current = links.map((a) => a.getAttribute("href").slice(1)).find((id) => visible.has(id));
      if (!current) return;
      links.forEach((a) => a.removeAttribute("aria-current"));
      byId.get(current).setAttribute("aria-current", "location");
    },
    { rootMargin: "-20% 0px -60% 0px" }
  );

  byId.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });
})();
