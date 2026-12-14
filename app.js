// Para añadir una sección, basta con añadirla aquí y usar el mismo id en el JSON.
const SECTIONS = [
  { id: "sporting", title: "Real Sporting de Gijón", nav: "Sporting" },
  { id: "primera", title: "Primera División", futbol: true },
  { id: "segunda", title: "Segunda División", futbol: true },
  { id: "champions", title: "Champions League", futbol: true },
  { id: "copa", title: "Copa del Rey", futbol: true },
  { id: "politica", title: "Política española", nav: "Política" },
  { id: "espana", title: "Actualidad en España", nav: "España" },
];
const FUTBOL = SECTIONS.filter((s) => s.futbol);
const MAIN_NAV = [
  ["portada", "Portada"],
  ["espana", "España"],
  ["politica", "Política"],
  ["futbol", "Fútbol"],
  ["sporting", "Sporting"],
];

const $ = (id) => document.getElementById(id);
const content = $("content");
const picker = $("edition-picker");
let edition = null;

function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function formatDate(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString("es-ES", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

const newsOf = (id) => edition.secciones?.[id]?.noticias ?? [];

function article(item, id, className = "") {
  const link = `href="${esc(item.enlace)}" target="_blank" rel="noopener"`;
  // Sin foto (o si no carga) queda a la vista la portadilla de la sección.
  const photo = item.imagen
    ? `<img src="${esc(item.imagen)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
    : "";
  const section = SECTIONS.find((s) => s.id === id);
  const image = `<div class="cover ${section.futbol || id === "sporting" ? "pitch" : ""}"><span>${section.nav ?? section.title}</span>${photo}</div>`;
  const credit = item.credito_imagen ? `. Foto: ${esc(item.credito_imagen)}` : "";
  return `
    <article class="${className}" style="--c: var(--${id})">
      ${image}
      <div>
      <h3><a ${link}>${esc(item.titular)}</a></h3>
      <p>${esc(item.resumen)}</p>
      <p class="meta">${esc(item.fuente)}${credit}</p>
      </div>
    </article>`;
}

const grid = (items, id) => `<div class="grid">${items.map((i) => article(i, id)).join("")}</div>`;
const heading = (title, id, linked = true) =>
  `<h2 style="--c: var(--${id})">${title}${linked ? ` <a href="#${id}">Ver sección</a>` : ""}</h2>`;

function table(rows) {
  if (!rows?.length) return "";
  const keys = ["puntos", "jugados", "ganados", "empatados", "perdidos"];
  const body = rows.map((r) => `
    <tr class="${r.destacado ? "highlight" : ""}">
      <td>${esc(r.posicion)}</td><td class="team">${esc(r.equipo)}</td>
      ${keys.map((k) => `<td>${esc(r[k])}</td>`).join("")}
    </tr>`).join("");
  return `
    <aside>
      <table>
        <caption>Clasificación</caption>
        <thead><tr><th>#</th><th class="team">Equipo</th><th>Pts</th><th>PJ</th><th>G</th><th>E</th><th>P</th></tr></thead>
        <tbody>${body}</tbody>
      </table>
    </aside>`;
}

function sectionView(section) {
  const [first, ...rest] = newsOf(section.id);
  const news = first
    ? article(first, section.id, "lead") + grid(rest, section.id)
    : `<p class="empty">Sin noticias en esta sección en esta edición.</p>`;
  const standings = table(edition.secciones?.[section.id]?.clasificacion);
  return heading(section.title, section.id, false) +
    (standings ? `<div class="with-table"><div>${news}</div>${standings}</div>` : news);
}

// Resumen por bloques: se usa en la portada y en "Fútbol".
function blocks(sections, skip) {
  return sections.map((s) => {
    const items = newsOf(s.id).filter((i) => i !== skip).slice(0, 3);
    if (!items.length) return "";
    return `<section class="block">${heading(s.title, s.id)}${grid(items, s.id)}</section>`;
  }).join("");
}

function render() {
  if (!edition) return;
  const hash = location.hash.slice(1);
  const section = SECTIONS.find((s) => s.id === hash);
  const route = section || hash === "futbol" ? hash : "portada";
  const inFutbol = route === "futbol" || Boolean(section?.futbol);

  const links = (entries, active) => entries.map(([id, label]) =>
    `<li><a href="#${id}"${id === active ? ' aria-current="page"' : ""}>${label}</a></li>`).join("");
  $("mainnav").innerHTML = links(MAIN_NAV, inFutbol ? "futbol" : route);
  $("subnav").innerHTML = links(FUTBOL.map((s) => [s.id, s.title]), route);
  $("subnav").parentElement.hidden = !inFutbol;

  let html;
  if (section) {
    html = sectionView(section);
  } else if (route === "futbol") {
    html = blocks(FUTBOL);
  } else {
    const top = SECTIONS.find((s) => newsOf(s.id).length);
    const lead = top && newsOf(top.id)[0];
    html = lead ? article(lead, top.id, "lead") + blocks(SECTIONS, lead) : "";
  }
  content.innerHTML = html || `<p class="empty">Sin noticias en esta edición.</p>`;
  $("edition-date").textContent = formatDate(edition.fecha);
}

function showError(error) {
  content.innerHTML = `<p class="empty">No se pudo cargar el periódico. Inténtalo de nuevo en un rato.</p>`;
  console.error(error);
}

async function getJSON(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`No se pudo cargar ${path}`);
  return response.json();
}

async function loadEdition(date) {
  edition = await getJSON(`data/${date}.json`);
  render();
}

async function init() {
  const { ediciones } = await getJSON("data/ediciones.json");
  if (!ediciones.length) {
    content.innerHTML = `<p class="empty">Todavía no hay ediciones publicadas.</p>`;
    return;
  }
  picker.innerHTML = ediciones
    .map((d) => `<option value="${esc(d)}">${formatDate(d)}</option>`).join("");
  picker.addEventListener("change", () => loadEdition(picker.value).catch(showError));
  await loadEdition(ediciones[0]);
}

window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
init().catch(showError);
