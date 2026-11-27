// Keyboard & mouse cheat-sheet.
import { icon } from "../ui/icon.js";
import { EN, KO, t } from "../i18n.js";

const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
const MOD = isMac ? "⌘" : "Ctrl";

const ROWS_IT = [
  ["Muoversi", [
    [["Trascina", "←↑→↓", "WASD"], "Sposta la mappa"],
    [["Rotella", "+", "–"], "Zoom avanti e indietro"],
    [["Doppio clic"], "Zoom su un punto"],
    [["Due dita"], "Pizzica per lo zoom, trascina per spostarti (touch)"],
    [["Minimappa"], "Clicca o trascina per saltare"],
  ]],
  ["Esplorare", [
    [["Clic su città"], "Apri la schermata della città"],
    [["Clic sulla terra"], "Apri quella regione"],
    [["/", `${MOD} K`], "Cerca città e regioni"],
    [["L", "Maiusc L"], "Lente successiva / precedente"],
    [["Legenda"], "Passa sopra la scala o trascinala per mostrare solo quell'intervallo"],
    [["R"], "Mostra o nascondi le risorse"],
  ]],
  ["Pannelli", [
    [["?"], "Questo aiuto"],
    [["Esc"], "Chiude aiuto, ricerca, Almanacco, poi il pannello"],
  ]],
];

const ROWS_EN = [
  ["Move", [
    [["Drag", "←↑→↓", "WASD"], "Pan the map"],
    [["Scroll", "+", "–"], "Zoom in and out"],
    [["Double-click"], "Zoom in on a spot"],
    [["Two fingers"], "Pinch to zoom, drag to pan (touch)"],
    [["Minimap"], "Click or drag to jump"],
  ]],
  ["Explore", [
    [["Click city"], "Open the city screen"],
    [["Click land"], "Open that region"],
    [["/", `${MOD} K`], "Search cities and regions"],
    [["L", "Shift L"], "Next / previous lens"],
    [["Legend"], "Hover or drag the scale to show only that range"],
    [["R"], "Show or hide resources"],
  ]],
  ["Panels", [
    [["?"], "This help"],
    [["Esc"], "Close help, search, Almanac, then the panel"],
  ]],
];

const ROWS_KO = [
  ["이동", [
    [["드래그", "←↑→↓", "WASD"], "지도 이동"],
    [["휠", "+", "–"], "확대·축소"],
    [["더블 클릭"], "한 지점으로 확대"],
    [["두 손가락"], "모아서 확대·축소, 드래그로 이동 (터치)"],
    [["미니맵"], "클릭하거나 드래그해서 바로 이동"],
  ]],
  ["탐색", [
    [["도시 클릭"], "도시 화면 열기"],
    [["땅 클릭"], "해당 지역 열기"],
    [["/", `${MOD} K`], "도시·지역 검색"],
    [["L", "Shift L"], "다음 / 이전 렌즈"],
    [["범례"], "눈금에 마우스를 올리거나 드래그해 그 구간만 표시"],
    [["R"], "자원 표시·숨기기"],
  ]],
  ["패널", [
    [["?"], "이 도움말"],
    [["Esc"], "도움말, 검색, 알마낙, 패널 순으로 닫기"],
  ]],
];

const ROWS = KO ? ROWS_KO : EN ? ROWS_EN : ROWS_IT;

export function initHelp() {
  const modal = document.getElementById("help");
  if (!modal) return { open() {}, close() {}, get isOpen() { return false; } };
  const card = modal.querySelector(".help-card");
  let restore = null;
  card.innerHTML = `
    <button class="icon-btn help-close" data-close aria-label="${t("Chiudi l'aiuto", "Close help")}">${icon("close", "✕", { size: 13 })}</button>
    <h2 id="help-title">${icon("help", "?", { size: 22 })}<span>${t("Comandi", "Controls")}</span></h2>
    <div class="help-cols">${ROWS.map(([title, rows]) => `
      <section><h3>${title}</h3>${rows.map(([keys, what]) => `
        <div class="help-row"><span class="keys">${keys.map((k) => `<kbd>${k}</kbd>`).join("")}</span><span>${what}</span></div>`).join("")}
      </section>`).join("")}</div>
    <p class="help-foot">${t(`Ogni numero risale a dati pubblici: apri l'<b>Almanacco</b> per le fonti.
      Il link nella barra degli indirizzi riapre sempre esattamente questa vista.
      Codice sorgente: <a href="https://github.com/linker81/italyciv/">italiaciv</a> (MIT; adattamento all'Italia di usaciv di Andrej Karpathy, vedi il README).`, `Every number traces back to public data: open the <b>Almanac</b> for sources.
      The link in the address bar always reopens this exact view.
      Source code:<a href="https://github.com/linker81/italyciv/">italiaciv</a> (MIT; an adaptation to Italy of Andrej Karpathy's usaciv, see its README).`, `모든 수치는 공개 데이터를 바탕으로 합니다: 출처는 <b>알마낙</b>에서 확인하세요.
      주소창의 링크는 언제나 이 화면을 그대로 다시 엽니다.
      소스 코드: <a href="https://github.com/linker81/italyciv/">italiaciv</a> (MIT; Andrej Karpathy의 usaciv를 이탈리아용으로 바꾼 것, README 참고).`)}</p>`;

  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    if (restore && document.contains(restore)) restore.focus();
    restore = null;
  };
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) close();
  });
  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    e.preventDefault(); // the only focusable control is the close button
    card.querySelector("[data-close]").focus();
  });

  return {
    open() {
      if (!modal.hidden) return;
      restore = document.activeElement;
      modal.hidden = false;
      card.querySelector("[data-close]").focus();
    },
    close,
    toggle() { modal.hidden ? this.open() : close(); },
    get isOpen() { return !modal.hidden; },
  };
}
