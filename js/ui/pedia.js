// The Almanac: what every number means and exactly where it comes from.
import { DEC, locale, EN, KO, t } from "../i18n.js";
import { resolveTables } from "../terrain.js";
import { esc } from "../format.js";
import { parseHex, luminance } from "../color.js";
import { icon, glyph } from "./icon.js";

const COVER_ICON = { forest_deciduous: "l-forest", forest_evergreen: "l-forest", forest_mixed: "l-forest", cropland: "l-farmland", pasture: "l-farmland", urban: "l-developed" };
// Glyph colour that reads on a resource medallion (dark on light faces such as nuclear yellow or silver).
const inkOn = (hex) => {
  try { return /^#[0-9a-f]{6}$/i.test(hex || "") && luminance(parseHex(hex)) > 0.4 ? "#1c1710" : "#f8f0d8"; } catch { return "#f8f0d8"; }
};
const CATEGORY = { energy: "Energia", mineral: "Minerali", agri: "Agricoltura" };
const CATEGORY_EN = { energy: "Energy", mineral: "Minerals", agri: "Agriculture" };
const CATEGORY_KO = { energy: "에너지", mineral: "광물", agri: "농업" };
// Italian page names → English ones (callers open pages by their Italian name).
const ALIAS = { "Questa mappa": "About this map", Rese: "Yields", Regioni: "Regions", Terreno: "Terrain", Lenti: "Lenses", Risorse: "Resources", Fonti: "Sources" };
// Italian page names → Korean ones.
const ALIAS_KO = { "Questa mappa": "이 지도", Rese: "산출물", Regioni: "지역", Terreno: "지형", Lenti: "렌즈", Risorse: "자원", Fonti: "출처" };

export function initPedia(data) {
  const modal = document.getElementById("pedia");
  const card = modal.querySelector(".modal-card");
  const nav = document.getElementById("pedia-nav");
  const body = document.getElementById("pedia-body");
  const srcName = (id) => data.sources?.find((s) => s.id === id)?.title || id || "";
  let restoreFocus = null;

  const h2 = (ic, fb, text) => `<h2>${icon(ic, fb, { size: 24 })}<span>${esc(text)}</span></h2>`;

  const pages = {
    "Questa mappa": () => `
      ${h2("pedia", "📖", "Questa mappa")}
      <p>Questa è l'Italia vera, disegnata come un gioco di strategia. Ogni esagono, città e numero viene da dati pubblici,
      elencati in <i>Fonti</i>. Le poche cose stimate o scelte a mano sono dichiarate dove compaiono.</p>
      <p>È un adattamento all'Italia di <i>usaciv</i> di Andrej Karpathy, la stessa idea applicata agli Stati Uniti.</p>
      <p><b>È un divertissement, non uno strumento di analisi.</b> È nato come test delle capacità di rappresentazione di Claude Opus 5.5, con un intervento umano minimo: la mappa è da esplorare, non da usare per trarre conclusioni, confrontare luoghi o prendere decisioni.</p>
      <h4>Come è costruita</h4>
      <p>L'Italia è proiettata (conica equivalente di Albers, paralleli standard 38° e 46° N) e divisa in
      ${data.world.grid.cols}×${data.world.grid.rows} esagoni, ognuno di ${data.world.grid.radius * 2} km da vertice a vertice
      (circa ${Math.round(data.world.grid.radius * data.world.grid.radius * 2.598)} km²). Ogni esagono appartiene alla regione e
      alla provincia che coprono la maggior parte dei suoi 7 punti campione.</p>
      <p><b>Città</b>: le 107 province (e città metropolitane) del 2023, ognuna con il nome e la posizione del suo capoluogo.
      I numeri di una città sono quelli dell'<b>intera provincia</b>: è il livello a cui sono pubblicate quasi tutte le statistiche
      usate qui, ed è il più vicino alle aree metropolitane della versione americana.</p>
      <h4>Comandi</h4>
      <p>Trascina o usa le frecce / WASD per spostarti · rotella, +/– o doppio clic per lo zoom · clicca una città o una regione
      per aprirla · / o ⌘K per cercare · L per scorrere le lenti · R per mostrare o nascondere le risorse · ? per tutte le
      scorciatoie · Esc per chiudere. Il selettore IT | EN nella barra in alto cambia la lingua.</p>
      <p>La barra degli indirizzi contiene sempre il link a ciò che stai guardando (lente, selezione e vista); usa
      <i>Condividi</i> per copiarlo o per scaricare un'immagine.</p>`,
    Rese: () => `
      ${h2("y-production", "⚙️", "Rese")}
      <p>Le rese di Civilization associate a misure reali, tutte <i>conteggi</i> per provincia (così si possono sommare per
      regione e per l'Italia). Non esistendo qui dati sull'occupazione per settore, ogni resa usa la misura più vicina
      disponibile: la descrizione dice esattamente quale. <b>L'Oro non è il PIL</b> ma il reddito disponibile delle famiglie.</p>
      <table>${data.nation.yields.map((y) => `<tr><td class="ic" style="color:${esc(y.color)}">${glyph(y, 26)}</td><td><b style="color:${esc(y.color)}">${esc(y.label)}</b><br>${esc(y.description)}</td></tr>`).join("")}</table>
      <p class="muted">Le quote e i tassi sono del 2019-2020 (Qualità della vita 2020), la popolazione del 2023: i conteggi
      mescolano quindi anni diversi.</p>
      <h4>Benessere e casa</h4>
      <p>Tasso di occupazione: occupati di 15-64 anni sulla popolazione della stessa età (ISTAT 2019). Prezzi delle case e
      affitti sono quelli di un appartamento nuovo di 100 m² in zona semicentrale <i>nel capoluogo</i> (Scenari Immobiliari,
      ottobre 2020), non la media della provincia.</p>`,
    Regioni: () => `
      ${h2("terrain", "🗺️", "Regioni")}
      <p>Clicca un esagono senza città per aprire la sua regione. I numeri di una regione sono la somma (o la media pesata per
      popolazione) delle sue province.</p>
      <p>Le <b>posizioni</b> («3ª su 20») confrontano le 20 regioni; 1 è la più grande. Il Trentino-Alto Adige è una regione
      sola, con le due province autonome di Trento e Bolzano.</p>
      <p>San Marino e la Città del Vaticano sono stati esteri: sono troppo piccoli per avere un esagono.</p>
      ${data.states ? "" : `<p class="muted">Questi dati non hanno states.json: i pannelli delle regioni mostrano solo nomi e città.</p>`}`,
    Terreno: () => {
      const t = data.w?.tables || resolveTables(data.world.tables);
      const hasCover = Array.isArray(data.world.cover);
      const notes = data.world.tables?.notes || {};
      const row = (x) => `<tr><td class="nm">${x.color ? `<span class="swatch" style="background:${esc(x.color)}"></span>` : ""}${
        COVER_ICON[x.key] ? icon(COVER_ICON[x.key], "", { size: 15 }) + " " : ""}<b>${esc(x.name)}</b></td><td>${esc(x.rule || "")}</td></tr>`;
      return `
      ${h2("terrain", "🗺️", "Terreno")}
      <p>Ogni esagono fa la media delle quote dentro di sé. Il rilievo viene dalla quota media e dalla rugosità (deviazione
      standard) di quei campioni; l'ombreggiatura dalle differenze di quota con gli esagoni vicini, illuminati da nord-ovest.</p>
      <p class="muted">${esc(notes.relief || "")}</p>
      <h4>${icon("l-forest", "🌲", { size: 16 })} Copertura del suolo</h4>
      ${hasCover
        ? `<p><b>${esc(notes.cover || "")}</b></p>
           <table>${t.cover.filter((x) => x.id > 0).map(row).join("")}</table>`
        : `<p class="muted">Questi dati non hanno la copertura del suolo; la terra è colorata per quota.</p>`}
      <h4>Rilievo</h4>
      <table>${t.relief.map(row).join("")}</table>
      <h4>${icon("r-hydro", "💧", { size: 16 })} Acque</h4>
      <p class="muted">${esc(notes.water || "")}</p>
      <table>${t.water.filter((x) => x.id > 0).map(row).join("")}</table>
      <h4>Oltre i confini</h4>
      <p class="muted">Le terre straniere (Francia, Svizzera, Austria, Slovenia, Croazia, la Corsica, Malta, la Tunisia…)
      sono disegnate sotto una leggera nebbia: servono da contesto e non sono mappate in dettaglio.</p>`;
    },
    Lenti: () => `
      ${h2("layers", "▤", "Lenti")}
      <p>Le lenti ricolorano la mappa secondo una misura, costruita dai dati delle province (${esc(data.lenses.vintage)}). Ogni
      esagono è campionato in 7 punti: il valore dell'esagono è la media dei valori delle province in quei punti. La lente
      Popolazione usa invece la densità dei singoli comuni, quindi mostra le città dentro le province.</p>
      <p>La legenda mostra quanti esagoni cadono su ogni valore. Passaci sopra o trascina per mostrare solo quell'intervallo.</p>
      ${(data.lenses.groups || [{ id: null, name: "" }]).map((g) => {
        const ls = data.lenses.lenses.filter((l) => !g.id || l.group === g.id);
        if (!ls.length) return "";
        return `${g.name ? `<h3 class="grp">${icon(`g-${g.id}`, "", { size: 16 })} ${esc(g.name)}</h3>` : ""}${ls.map((l) => `
          <div class="lens-entry"><div class="le-ic">${glyph(l, 26)}</div><div>
          <h4>${esc(l.name)}</h4><p>${esc(l.description)}${l.note ? `<br><i>${esc(l.note)}</i>` : ""}<br>
          <i class="le-ramp" style="background:linear-gradient(90deg, ${(l.ramp || []).map(esc).join(",")})"></i>
          <span class="muted">Scala: ${l.scale === "log" ? "logaritmica" : "lineare"}, ${l.domain[0].toLocaleString(locale)}–${l.domain[1].toLocaleString(locale)} ${esc(l.unit)}${
            l.higher_is === "good" ? " · più alto è meglio" : l.higher_is === "bad" ? " · più alto è peggio" : ""}${l.source ? " · " + esc(srcName(l.source)) : ""}</span></p></div></div>`).join("")}`;
      }).join("")}`,
    Risorse: () => {
      const r = data.resources;
      if (!r?.types?.length) return `${h2("resources", "⛏️", "Risorse")}<p class="muted">Questi dati non hanno il livello delle risorse.</p>`;
      const count = new Map();
      for (const it of r.items || []) count.set(it.type, (count.get(it.type) || 0) + 1);
      const cats = [...new Set(r.types.map((t) => t.category || "other"))];
      return `
      ${h2("resources", "⛏️", "Risorse")}
      <p>Le risorse segnano le centrali elettriche più grandi del paese sugli esagoni dove si trovano. Sono mostrati solo
      gli impianti significativi: la soglia di ogni tipo è nella sua descrizione. Da lontano un esagono mostra la sua risorsa
      più importante; avvicinati per vederne di più. Premi <b>R</b> per mostrarle o nasconderle.</p>
      ${cats.map((c) => `<h4>${esc(CATEGORY[c] || c)}</h4><table class="res-table">
        <tr><th></th><th>Tipo</th><th>Che cosa conta</th><th>Siti</th></tr>
        ${r.types.filter((t) => (t.category || "other") === c).map((t) => `<tr>
          <td class="ic"><span class="res-ic" style="background:${esc(t.color || "#24384f")};color:${inkOn(t.color)}">${glyph(t, 20)}</span></td>
          <td class="nm"><b>${esc(t.name)}</b>${t.unit ? `<br><span class="muted">valore in ${esc(t.unit)}</span>` : ""}</td>
          <td>${esc(t.description || "")}<br><span class="muted">Fonte: ${esc(srcName(t.source))}</span></td>
          <td class="num">${count.get(t.id) || 0}</td></tr>`).join("")}</table>`).join("")}`;
    },
    Fonti: () => `
      ${h2("pedia", "📖", "Fonti")}
      ${data.sources.map((s) => `
        <h4>${esc(s.title)}</h4>
        <p>${esc(s.description)}<br>
        <span class="muted">${esc(s.publisher)} · ${esc(s.license)}${s.vintage ? " · " + esc(s.vintage) : ""} ·
        <a href="${esc(s.homepage)}" target="_blank" rel="noopener">sito</a></span></p>
        <table>${(s.files || []).map((f) => `<tr><td><code>${esc(f.url)}</code>${f.sha256 ? `<br><span class="muted">sha256 ${esc(f.sha256.slice(0, 16))}…</span>` : ""}</td><td class="muted" style="white-space:nowrap">${esc((f.retrieved || "").slice(0, 10))}<br>${f.bytes ? ((f.bytes || 0) / 1e6).toFixed(1).replace(".", DEC) + " MB" : ""}</td></tr>`).join("")}</table>`).join("")}`,
  };

  const pagesEN = {
    "About this map": () => `
      ${h2("pedia", "📖", "About this map")}
      <p>This is the real Italy, drawn like a strategy game. Every hex, city and number comes from public data, listed
      under <i>Sources</i>. The few things that are estimated or picked by hand are said so where they appear.</p>
      <p>It is an adaptation to Italy of Andrej Karpathy's <i>usaciv</i>, the same idea applied to the United States.</p>
      <p><b>This is a divertissement, not an analysis tool.</b> It began as a test of the representational abilities of Claude Opus 5.5, with minimal human intervention: the map is meant to be explored, not used to draw conclusions, compare places or make decisions.</p>
      <h4>How it's built</h4>
      <p>Italy is projected (Albers equal-area conic, standard parallels 38° and 46° N) and cut into
      ${data.world.grid.cols}×${data.world.grid.rows} hexes, each ${data.world.grid.radius * 2} km corner to corner
      (about ${Math.round(data.world.grid.radius * data.world.grid.radius * 2.598)} km²). Each hex belongs to the region and
      province that cover most of its 7 sample points.</p>
      <p><b>Cities</b> are the 107 provinces (and metropolitan cities) of 2023, each with the name and position of its capital.
      A city's numbers are those of the <b>whole province</b>: that is the level almost every statistic used here is published
      at, and the closest thing to the metro areas of the American version.</p>
      <h4>Controls</h4>
      <p>Drag or arrow keys / WASD to pan · scroll, +/– or double-click to zoom · click a city or a region to open it ·
      / or ⌘K to search · L to cycle lenses · R to show or hide resources · ? for all shortcuts · Esc to close.
      The IT | EN switch in the top bar changes the language.</p>
      <p>The address bar always holds a link to what you're looking at (lens, selection and view); use <i>Share</i> to copy it
      or to download a picture.</p>`,
    Yields: () => `
      ${h2("y-production", "⚙️", "Yields")}
      <p>Civilization's yields mapped onto real measures, all of them <i>counts</i> per province (so they add up to regions and
      to Italy). There are no jobs-by-industry figures here, so each yield uses the closest measure available: its description
      says exactly which. <b>Gold is not GDP</b> but households' disposable income.</p>
      <table>${data.nation.yields.map((y) => `<tr><td class="ic" style="color:${esc(y.color)}">${glyph(y, 26)}</td><td><b style="color:${esc(y.color)}">${esc(y.label)}</b><br>${esc(y.description)}</td></tr>`).join("")}</table>
      <p class="muted">Shares and rates are from 2019-2020 (Qualità della vita 2020), population from 2023: the counts mix
      different years.</p>
      <h4>Prosperity &amp; housing</h4>
      <p>Employment rate: employed people aged 15-64 over the population of that age (ISTAT 2019). Home prices and rents are
      those of a new 100 m² flat in a semi-central area <i>of the provincial capital</i> (Scenari Immobiliari, October 2020),
      not the province average.</p>`,
    Regions: () => `
      ${h2("terrain", "🗺️", "Regions")}
      <p>Click any land hex without a city to open its region. A region's numbers are the sum (or the population-weighted
      mean) of its provinces.</p>
      <p><b>Ranks</b> ("#3 of 20") compare the 20 regions; 1 is the largest. Trentino-Alto Adige is a single region made of
      the two autonomous provinces of Trento and Bolzano.</p>
      <p>San Marino and Vatican City are foreign states, too small to hold a hex.</p>
      ${data.states ? "" : `<p class="muted">This data build has no states.json, so region panels show names and cities only.</p>`}`,
    Terrain: () => {
      const tb = data.w?.tables || resolveTables(data.world.tables);
      const hasCover = Array.isArray(data.world.cover);
      const notes = data.world.tables?.notes || {};
      const row = (x) => `<tr><td class="nm">${x.color ? `<span class="swatch" style="background:${esc(x.color)}"></span>` : ""}${
        COVER_ICON[x.key] ? icon(COVER_ICON[x.key], "", { size: 15 }) + " " : ""}<b>${esc(x.name)}</b></td><td>${esc(x.rule || "")}</td></tr>`;
      return `
      ${h2("terrain", "🗺️", "Terrain")}
      <p>Each hex averages the elevation inside it. Relief comes from the mean elevation and roughness (standard deviation)
      of those samples; shading comes from elevation differences with neighbouring hexes, lit from the north-west.</p>
      <p class="muted">${esc(notes.relief || "")}</p>
      <h4>${icon("l-forest", "🌲", { size: 16 })} Land cover</h4>
      ${hasCover
        ? `<p><b>${esc(notes.cover || "")}</b></p>
           <table>${tb.cover.filter((x) => x.id > 0).map(row).join("")}</table>`
        : `<p class="muted">This data build has no land cover; land is coloured by elevation.</p>`}
      <h4>Relief</h4>
      <table>${tb.relief.map(row).join("")}</table>
      <h4>${icon("r-hydro", "💧", { size: 16 })} Water</h4>
      <p class="muted">${esc(notes.water || "")}</p>
      <table>${tb.water.filter((x) => x.id > 0).map(row).join("")}</table>
      <h4>Beyond the borders</h4>
      <p class="muted">Foreign land (France, Switzerland, Austria, Slovenia, Croatia, Corsica, Malta, Tunisia…) is drawn under
      a light fog: it is shown for context and not mapped in detail.</p>`;
    },
    Lenses: () => `
      ${h2("layers", "▤", "Lenses")}
      <p>Lenses recolour the map by one measure, built from province data (${esc(data.lenses.vintage)}). Each hex is sampled
      at 7 points: its value is the mean of the provinces' values at those points. The Population lens uses the density of
      each municipality instead, so it shows the towns inside the provinces.</p>
      <p>The legend shows how many hexes fall at each value. Hover or drag on it to show only that range on the map.</p>
      ${(data.lenses.groups || [{ id: null, name: "" }]).map((g) => {
        const ls = data.lenses.lenses.filter((l) => !g.id || l.group === g.id);
        if (!ls.length) return "";
        return `${g.name ? `<h3 class="grp">${icon(`g-${g.id}`, "", { size: 16 })} ${esc(g.name)}</h3>` : ""}${ls.map((l) => `
          <div class="lens-entry"><div class="le-ic">${glyph(l, 26)}</div><div>
          <h4>${esc(l.name)}</h4><p>${esc(l.description)}${l.note ? `<br><i>${esc(l.note)}</i>` : ""}<br>
          <i class="le-ramp" style="background:linear-gradient(90deg, ${(l.ramp || []).map(esc).join(",")})"></i>
          <span class="muted">Scale: ${l.scale}, ${l.domain[0].toLocaleString(locale)}–${l.domain[1].toLocaleString(locale)} ${esc(l.unit)}${
            l.higher_is === "good" ? " · higher is better" : l.higher_is === "bad" ? " · higher is worse" : ""}${l.source ? " · " + esc(srcName(l.source)) : ""}</span></p></div></div>`).join("")}`;
      }).join("")}`,
    Resources: () => {
      const r = data.resources;
      if (!r?.types?.length) return `${h2("resources", "⛏️", "Resources")}<p class="muted">This data build has no resources layer.</p>`;
      const count = new Map();
      for (const it of r.items || []) count.set(it.type, (count.get(it.type) || 0) + 1);
      const cats = [...new Set(r.types.map((x) => x.category || "other"))];
      return `
      ${h2("resources", "⛏️", "Resources")}
      <p>Resources mark the country's biggest power plants on the hexes where they are. Only meaningful sites are shown:
      each type's threshold is in its description. Zoomed out, a hex shows its highest-ranked resource; zoom in to see more.
      Press <b>R</b> to show or hide them.</p>
      ${cats.map((c) => `<h4>${esc(CATEGORY_EN[c] || c)}</h4><table class="res-table">
        <tr><th></th><th>Type</th><th>What counts</th><th>Sites</th></tr>
        ${r.types.filter((x) => (x.category || "other") === c).map((x) => `<tr>
          <td class="ic"><span class="res-ic" style="background:${esc(x.color || "#24384f")};color:${inkOn(x.color)}">${glyph(x, 20)}</span></td>
          <td class="nm"><b>${esc(x.name)}</b>${x.unit ? `<br><span class="muted">value in ${esc(x.unit)}</span>` : ""}</td>
          <td>${esc(x.description || "")}<br><span class="muted">Source: ${esc(srcName(x.source))}</span></td>
          <td class="num">${count.get(x.id) || 0}</td></tr>`).join("")}</table>`).join("")}`;
    },
    Sources: () => `
      ${h2("pedia", "📖", "Sources")}
      ${data.sources.map((s) => `
        <h4>${esc(s.title)}</h4>
        <p>${esc(s.description)}<br>
        <span class="muted">${esc(s.publisher)} · ${esc(s.license)}${s.vintage ? " · " + esc(s.vintage) : ""} ·
        <a href="${esc(s.homepage)}" target="_blank" rel="noopener">homepage</a></span></p>
        <table>${(s.files || []).map((f) => `<tr><td><code>${esc(f.url)}</code>${f.sha256 ? `<br><span class="muted">sha256 ${esc(f.sha256.slice(0, 16))}…</span>` : ""}</td><td class="muted" style="white-space:nowrap">${esc((f.retrieved || "").slice(0, 10))}<br>${f.bytes ? ((f.bytes || 0) / 1e6).toFixed(1) + " MB" : ""}</td></tr>`).join("")}</table>`).join("")}`,
  };
  const pagesKO = {
    "이 지도": () => `
      ${h2("pedia", "📖", "이 지도")}
      <p>실제 이탈리아를 전략 게임처럼 그린 지도입니다. 모든 육각형, 도시, 수치는 <i>출처</i>에 정리된 공개 데이터에서 나옵니다.
      추정했거나 손으로 고른 소수의 항목은 나타나는 자리에 그렇다고 밝혀 두었습니다.</p>
      <p>Andrej Karpathy의 <i>usaciv</i>(같은 아이디어를 미국에 적용한 작품)를 이탈리아에 맞게 바꾼 것입니다.</p>
      <p><b>이것은 분석 도구가 아니라 재미로 만든 작품(divertissement)입니다.</b> Claude Opus 5.5의 표현 능력을 시험하려고 최소한의 인간 개입으로 만들기 시작했습니다. 이 지도는 탐험하는 것이지, 결론을 내리거나 장소를 비교하거나 결정을 내리는 데 쓰는 것이 아닙니다.</p>
      <h4>만드는 방법</h4>
      <p>이탈리아를 투영하고(알베르스 등적 원추 도법, 표준위선 북위 38°·46°) ${data.world.grid.cols}×${data.world.grid.rows}개의
      육각형으로 나눕니다. 각 육각형은 꼭짓점 사이 ${data.world.grid.radius * 2} km
      (약 ${Math.round(data.world.grid.radius * data.world.grid.radius * 2.598)} km²)입니다. 각 육각형은 7개 표본 지점의
      대부분을 덮는 지역과 현에 속합니다.</p>
      <p><b>도시</b>: 2023년 기준 107개 현(및 광역시)이며, 각각 주도의 이름과 위치를 씁니다.
      한 도시의 수치는 <b>현 전체</b>의 수치입니다: 여기 쓰인 통계 대부분이 발표되는 단위가 현이고,
      미국판의 대도시권에 가장 가까운 단위이기도 합니다.</p>
      <h4>조작법</h4>
      <p>드래그 또는 화살표 키 / WASD로 이동 · 휠, +/– 또는 더블 클릭으로 확대·축소 · 도시나 지역을 클릭해 열기 ·
      / 또는 ⌘K로 검색 · L로 렌즈 전환 · R로 자원 표시·숨기기 · ?로 모든 단축키 보기 · Esc로 닫기.
      상단 바의 IT | EN | KO 전환으로 언어를 바꿉니다.</p>
      <p>주소창에는 항상 지금 보고 있는 화면(렌즈, 선택, 시점)의 링크가 있습니다.
      <i>공유</i>로 복사하거나 이미지로 저장하세요.</p>`,
    "산출물": () => `
      ${h2("y-production", "⚙️", "산출물")}
      <p>문명(Civilization)의 산출물을 실제 지표에 대응시킨 것으로, 모두 현 단위의 <i>개수</i>입니다(그래서 지역과
      이탈리아 전체로 합산할 수 있습니다). 이 데이터에는 업종별 고용 수치가 없어서 각 산출물은 가장 가까운 지표를
      사용합니다: 어떤 지표인지는 설명에 정확히 적혀 있습니다. <b>골드는 GDP가 아니라</b> 가계의 가처분소득입니다.</p>
      <table>${data.nation.yields.map((y) => `<tr><td class="ic" style="color:${esc(y.color)}">${glyph(y, 26)}</td><td><b style="color:${esc(y.color)}">${esc(y.label)}</b><br>${esc(y.description)}</td></tr>`).join("")}</table>
      <p class="muted">비율과 비중은 2019-2020년(삶의 질 2020) 것이고 인구는 2023년 것이라, 개수에는 서로 다른 연도가 섞여 있습니다.</p>
      <h4>생활과 주거</h4>
      <p>고용률: 15-64세 인구 중 취업자 비율(ISTAT 2019). 주택 가격과 임대료는 <i>주도의</i> 준도심에 있는
      신축 100 m² 아파트 기준(Scenari Immobiliari, 2020년 10월)으로, 현 평균이 아닙니다.</p>`,
    "지역": () => `
      ${h2("terrain", "🗺️", "지역")}
      <p>도시가 없는 육각형을 클릭하면 그 지역이 열립니다. 지역의 수치는 속한 현들의 합계(또는 인구 가중 평균)입니다.</p>
      <p><b>순위</b>(「20곳 중 3위」)는 20개 지역을 비교한 것으로, 1위가 가장 큽니다. 트렌티노알토아디제는
      트렌토와 볼차노 두 자치현으로 이루어진 하나의 지역입니다.</p>
      <p>산마리노와 바티칸 시국은 외국이라 육각형을 갖기에는 너무 작습니다.</p>
      ${data.states ? "" : `<p class="muted">이 데이터에는 states.json이 없어 지역 패널에 이름과 도시만 표시됩니다.</p>`}`,
    "지형": () => {
      const tb = data.w?.tables || resolveTables(data.world.tables);
      const hasCover = Array.isArray(data.world.cover);
      const notes = data.world.tables?.notes || {};
      const row = (x) => `<tr><td class="nm">${x.color ? `<span class="swatch" style="background:${esc(x.color)}"></span>` : ""}${
        COVER_ICON[x.key] ? icon(COVER_ICON[x.key], "", { size: 15 }) + " " : ""}<b>${esc(x.name)}</b></td><td>${esc(x.rule || "")}</td></tr>`;
      return `
      ${h2("terrain", "🗺️", "지형")}
      <p>각 육각형은 내부의 해발고도를 평균합니다. 지형은 그 표본들의 평균 해발과 거칠기(표준편차)에서 나오고,
      음영은 북서쪽에서 비춘 것처럼 이웃 육각형과의 해발 차에서 나옵니다.</p>
      <p class="muted">${esc(notes.relief || "")}</p>
      <h4>${icon("l-forest", "🌲", { size: 16 })} 토지 피복</h4>
      ${hasCover
        ? `<p><b>${esc(notes.cover || "")}</b></p>
           <table>${tb.cover.filter((x) => x.id > 0).map(row).join("")}</table>`
        : `<p class="muted">이 데이터에는 토지 피복이 없어 해발고도로 땅을 색칠합니다.</p>`}
      <h4>지형</h4>
      <table>${tb.relief.map(row).join("")}</table>
      <h4>${icon("r-hydro", "💧", { size: 16 })} 수계</h4>
      <p class="muted">${esc(notes.water || "")}</p>
      <table>${tb.water.filter((x) => x.id > 0).map(row).join("")}</table>
      <h4>국경 너머</h4>
      <p class="muted">외국 땅(프랑스, 스위스, 오스트리아, 슬로베니아, 크로아티아, 코르시카, 몰타, 튀니지…)은
      옅은 안개 아래로 그립니다: 맥락을 위한 것으로 자세히 매핑하지는 않았습니다.</p>`;
    },
    "렌즈": () => `
      ${h2("layers", "▤", "렌즈")}
      <p>렌즈는 현 데이터(${esc(data.lenses.vintage)})로 만든 지표에 따라 지도를 다시 색칠합니다. 각 육각형은 7개 지점에서
      표본을 뽑고, 그 지점들이 속한 현 값의 평균이 육각형의 값입니다. 인구 렌즈만 각 코무네(기초자치단체)의 밀도를
      사용해서 현 안의 도시들까지 보여줍니다.</p>
      <p>범례에는 각 값에 몇 개의 육각형이 해당하는지 나옵니다. 마우스를 올리거나 드래그하면 그 구간만 지도에 표시됩니다.</p>
      ${(data.lenses.groups || [{ id: null, name: "" }]).map((g) => {
        const ls = data.lenses.lenses.filter((l) => !g.id || l.group === g.id);
        if (!ls.length) return "";
        return `${g.name ? `<h3 class="grp">${icon(`g-${g.id}`, "", { size: 16 })} ${esc(g.name)}</h3>` : ""}${ls.map((l) => `
          <div class="lens-entry"><div class="le-ic">${glyph(l, 26)}</div><div>
          <h4>${esc(l.name)}</h4><p>${esc(l.description)}${l.note ? `<br><i>${esc(l.note)}</i>` : ""}<br>
          <i class="le-ramp" style="background:linear-gradient(90deg, ${(l.ramp || []).map(esc).join(",")})"></i>
          <span class="muted">눈금: ${l.scale === "log" ? "로그" : "선형"}, ${l.domain[0].toLocaleString(locale)}–${l.domain[1].toLocaleString(locale)} ${esc(l.unit)}${
            l.higher_is === "good" ? " · 높을수록 좋음" : l.higher_is === "bad" ? " · 높을수록 나쁨" : ""}${l.source ? " · " + esc(srcName(l.source)) : ""}</span></p></div></div>`).join("")}`;
      }).join("")}`,
    "자원": () => {
      const r = data.resources;
      if (!r?.types?.length) return `${h2("resources", "⛏️", "자원")}<p class="muted">이 데이터에는 자원 레이어가 없습니다.</p>`;
      const count = new Map();
      for (const it of r.items || []) count.set(it.type, (count.get(it.type) || 0) + 1);
      const cats = [...new Set(r.types.map((x) => x.category || "other"))];
      return `
      ${h2("resources", "⛏️", "자원")}
      <p>자원은 이 나라의 가장 큰 발전소들을 해당 육각형에 표시합니다. 의미 있는 시설만 보여주며, 각 유형의 기준은
      설명에 있습니다. 멀리서는 육각형의 가장 중요한 자원 하나만 보이고, 확대하면 더 많이 보입니다.
      <b>R</b>을 눌러 표시하거나 숨기세요.</p>
      ${cats.map((c) => `<h4>${esc(CATEGORY_KO[c] || c)}</h4><table class="res-table">
        <tr><th></th><th>유형</th><th>포함 기준</th><th>곳</th></tr>
        ${r.types.filter((x) => (x.category || "other") === c).map((x) => `<tr>
          <td class="ic"><span class="res-ic" style="background:${esc(x.color || "#24384f")};color:${inkOn(x.color)}">${glyph(x, 20)}</span></td>
          <td class="nm"><b>${esc(x.name)}</b>${x.unit ? `<br><span class="muted">단위: ${esc(x.unit)}</span>` : ""}</td>
          <td>${esc(x.description || "")}<br><span class="muted">출처: ${esc(srcName(x.source))}</span></td>
          <td class="num">${count.get(x.id) || 0}</td></tr>`).join("")}</table>`).join("")}`;
    },
    "출처": () => `
      ${h2("pedia", "📖", "출처")}
      ${data.sources.map((s) => `
        <h4>${esc(s.title)}</h4>
        <p>${esc(s.description)}<br>
        <span class="muted">${esc(s.publisher)} · ${esc(s.license)}${s.vintage ? " · " + esc(s.vintage) : ""} ·
        <a href="${esc(s.homepage)}" target="_blank" rel="noopener">홈페이지</a></span></p>
        <table>${(s.files || []).map((f) => `<tr><td><code>${esc(f.url)}</code>${f.sha256 ? `<br><span class="muted">sha256 ${esc(f.sha256.slice(0, 16))}…</span>` : ""}</td><td class="muted" style="white-space:nowrap">${esc((f.retrieved || "").slice(0, 10))}<br>${f.bytes ? ((f.bytes || 0) / 1e6).toFixed(1) + " MB" : ""}</td></tr>`).join("")}</table>`).join("")}`,
  };
  const pagesIT = pages;
  const P = KO ? pagesKO : EN ? pagesEN : pagesIT;
  const HOME = KO ? "이 지도" : EN ? "About this map" : "Questa mappa";

  const show = (name) => {
    if (KO && ALIAS_KO[name]) name = ALIAS_KO[name];
    else if (EN && ALIAS[name]) name = ALIAS[name];
    if (!P[name]) name = HOME;
    body.innerHTML = P[name]();
    body.scrollTop = 0;
    nav.querySelectorAll("button").forEach((b) => {
      const on = b.dataset.page === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-current", on ? "page" : "false");
    });
  };
  nav.innerHTML = `<div class="hd">${t("Almanacco", "Almanac", "알마낙")}</div>` + Object.keys(P).map((p) => `<button data-page="${esc(p)}">${esc(p)}</button>`).join("");
  nav.onclick = (e) => {
    const b = e.target.closest("button[data-page]");
    if (b) show(b.dataset.page);
  };
  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    if (restoreFocus && document.contains(restoreFocus)) restoreFocus.focus();
    restoreFocus = null;
  };
  modal.onclick = (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) close();
  };
  // Keep Tab inside the dialog.
  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = [...card.querySelectorAll("button, a[href], [tabindex]:not([tabindex='-1'])")].filter((x) => x.offsetParent);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  return {
    open(page = HOME) {
      if (modal.hidden) restoreFocus = document.activeElement;
      show(page);
      modal.hidden = false;
      (nav.querySelector("button.active") || card.querySelector("[data-close]"))?.focus();
    },
    close,
    get isOpen() {
      return !modal.hidden;
    },
  };
}
