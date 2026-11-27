// Language: Korean (default), Italian or English. The choice lives in localStorage ("italiaciv.lang") or the URL
// (?lang=en); switching reloads the page, so every module can read LANG once at import time.
//
//   t(it, en, ko)    the string for the current language (write them inline, next to each other); Korean falls
//                    back to the KO_STRINGS dictionary (keyed by the Italian text), then English, then Italian
//   localize(json)   replaces every key `x` that has an `x_ko` / `x_en` twin with the twin for the current
//                    language (Korean falls back to the English twin), and drops the `*_en` / `*_ko` keys
//   setLang(l)       stores the choice and reloads
import { KO_STRINGS } from "./ko.js";

const KEY = "italiaciv.lang";

function detect() {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "it" || q === "en" || q === "ko") return q;
  } catch { /* no location */ }
  try {
    const s = localStorage.getItem(KEY);
    if (s === "it" || s === "en" || s === "ko") return s;
  } catch { /* storage blocked */ }
  return "ko";
}

export const LANG = detect();
export const EN = LANG === "en";
export const KO = LANG === "ko";
export const t = (it, en, ko) => {
  if (KO) {
    if (ko !== undefined && ko !== null) return ko;
    const d = KO_STRINGS[it];
    if (d !== undefined) return d;
    return en !== undefined && en !== null ? en : it;
  }
  return EN ? (en !== undefined && en !== null ? en : it) : it;
};
export const locale = KO ? "ko-KR" : EN ? "en-US" : "it-IT";

export function localize(o) {
  if (Array.isArray(o)) {
    for (let i = 0; i < o.length; i++) o[i] = localize(o[i]);
    return o;
  }
  if (!o || typeof o !== "object") return o;
  for (const k of Object.keys(o)) {
    if (k.endsWith("_en") || k.endsWith("_ko")) continue;
    const v = o[k];
    if (v && typeof v === "object") localize(v);
  }
  for (const k of Object.keys(o)) {
    const isEn = k.endsWith("_en");
    const isKo = k.endsWith("_ko");
    if (!isEn && !isKo) continue;
    const base = k.slice(0, -3);
    if (isEn) {
      const koTwin = o[base + "_ko"];
      if ((EN || (KO && (koTwin === undefined || koTwin === null))) && o[k] != null) o[base] = o[k];
    } else if (KO && o[k] != null) {
      o[base] = o[k];
    }
    delete o[k];
  }
  return o;
}

export function setLang(l) {
  try { localStorage.setItem(KEY, l); } catch { /* storage blocked */ }
  try {
    const u = new URL(location.href);
    u.searchParams.delete("lang");
    location.replace(u.toString());
  } catch {
    location.reload();
  }
}

// Static texts of index.html (it is written in Italian): [selector, attribute or "text", English, Korean].
// Korean falls back to the English value when no Korean one is given.
const STATIC = [
  ["html", "lang", "en", "ko"],
  ["title", "text", "italiaciv — Italy as a strategy game", "italyciv — 전략 게임처럼 그린 이탈리아"],
  [".brand", "title", "Italy", "이탈리아"], [".brand-text", "text", "Italy", "이탈리아"],
  ["#yields", "aria-label", "National yields", "전국 산출물"],
  ["#search-input", "placeholder", "Search cities & regions", "도시·지역 검색"], ["#search-input", "aria-label", "Search cities and regions (/ or Ctrl K)", "도시·지역 검색 (/ 또는 Ctrl K)"],
  ["#btn-share", "aria-label", "Share this view", "이 화면 공유"], ["#btn-share", "title", "Share: copy a link or download an image", "공유: 링크 복사 또는 이미지 저장"],
  ["#btn-help", "aria-label", "Keyboard and mouse help", "키보드·마우스 도움말"], ["#btn-help", "title", "Help (?)", "도움말 (?)"],
  ["#btn-pedia", "aria-label", "Open the Almanac", "알마낙 열기"], ["#btn-pedia", "title", "What every number means and where it comes from", "모든 수치의 의미와 출처"],
  ["#map", "aria-label", "Hex map of Italy", "이탈리아 육각형 지도"], ["#city-panel", "aria-label", "Details", "상세 정보"],
  ["#lens-picker", "aria-label", "Choose a lens", "렌즈 선택"], ["#legend", "aria-label", "Lens legend", "렌즈 범례"], ["#lens-dock", "aria-label", "Map lenses", "지도 렌즈"],
  ["#btn-res", "aria-label", "Resources on tiles (R)", "타일 위 자원 (R)"], ["#btn-res", "title", "Show or hide resources on tiles (R)", "타일 위 자원 표시·숨기기 (R)"],
  ["#minimap", "aria-label", "Minimap: click to jump", "미니맵: 클릭해 이동"], ["#btn-minimap", "aria-label", "Show the minimap", "미니맵 표시"],
  ["#search-results", "aria-label", "Search results", "검색 결과"], ["#share-pop", "aria-label", "Share", "공유"], ["#yield-report", "aria-label", "National report", "전국 보고서"],
  ["#pedia .modal-card", "aria-label", "Almanac", "알마낙"], ["#pedia [data-close]", "aria-label", "Close the Almanac", "알마낙 닫기"], ["#pedia-nav", "aria-label", "Almanac pages", "알마낙 페이지"],
  ["#loading", "text", "Surveying the land…", "지역을 살펴보는 중…"],
];

export function applyStatic() {
  if ((!EN && !KO) || typeof document === "undefined") return;
  for (const [sel, attr, en, ko] of STATIC) {
    const val = KO ? (ko !== undefined ? ko : en) : en;
    for (const el of document.querySelectorAll(sel)) {
      if (attr === "text") el.textContent = val;
      else el.setAttribute(attr, val);
    }
  }
}
applyStatic();

/** The IT | EN | KO switch for the top bar. */
export function langSwitch() {
  const b = document.createElement("div");
  b.className = "lang-switch";
  b.setAttribute("role", "group");
  b.setAttribute("aria-label", t("Lingua", "Language", "언어"));
  const NAMES = { it: "Italiano", en: "English", ko: "한국어" };
  b.innerHTML = ["it", "en", "ko"].map((l) => `<button type="button" data-lang="${l}" aria-pressed="${l === LANG}" title="${NAMES[l]}">${l.toUpperCase()}</button>`).join("");
  b.addEventListener("click", (e) => {
    const l = e.target.closest("[data-lang]")?.dataset.lang;
    if (l && l !== LANG) setLang(l);
  });
  return b;
}

/** The decimal separator: `x.toFixed(1).replace(".", DEC)`. */
export const DEC = EN || KO ? "." : ",";
