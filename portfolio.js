"use strict";

// 테마 설정은 방문자의 기기에만 보관한다.
const root = document.documentElement;
const theme = document.querySelector(".theme");
function showTheme(mode) {
  const light = mode === "light";
  root.dataset.mode = light ? "light" : "dark";
  theme.querySelector("use").setAttribute("href", light ? "#moon" : "#sun");
  theme.setAttribute("aria-label", light ? "다크 모드로 전환" : "라이트 모드로 전환");
}
try { showTheme(localStorage.getItem("color-mode")); }
catch { showTheme("dark"); }
theme.addEventListener("click", () => {
  showTheme(root.dataset.mode === "dark" ? "light" : "dark");
  try { localStorage.setItem("color-mode", root.dataset.mode); }
  catch { /* 저장이 제한돼도 지금 보고 있는 화면의 테마는 유지한다. */ }
});

// 모바일 내비게이션
const toggle = document.querySelector(".menu");
const nav = document.querySelector("nav");
function menu(open) {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  toggle.querySelector("use").setAttribute("href", open ? "#close" : "#menu");
}
toggle.addEventListener("click", () => menu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (!toggle.contains(event.target) && nav.classList.contains("open")) menu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    menu(false);
    toggle.focus();
  }
});

// 현재 보고 있는 섹션에 밑줄을 긋는다. 짧은 마지막 섹션도 선택할 수 있다.
const links = [...nav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));
function highlight() {
  const end = window.scrollY + window.innerHeight >= root.scrollHeight - 3;
  const line = document.querySelector("header").offsetHeight + Math.min(160, window.innerHeight * 0.17);
  let current = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= line) current = i;
  });
  if (end) {
    const target = sections.findIndex(section => "#" + section.id === location.hash);
    const atAnchor = target >= 0 && sections[target].getBoundingClientRect().top >= 55;
    current = atAnchor ? target : sections.length - 1;
  }
  links.forEach((link, i) => {
    if (current === i) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", highlight, {passive:true});
window.addEventListener("resize", () => {
  if (window.innerWidth > 900) menu(false);
  highlight();
});
window.addEventListener("load", highlight);
window.addEventListener("hashchange", highlight);
document.querySelectorAll("details").forEach(item => item.addEventListener("toggle", highlight));


// 6단계 중 하나를 고르거나 전체 일정을 펼친다.
const buttons = [...document.querySelectorAll("[data-phase]")];
const rows = document.querySelectorAll("[data-stage]");
const allWeeks = document.querySelector("#all-weeks");
let phase = "0";
function selectPhase(showAll) {
  buttons.forEach(button => {
    button.setAttribute("aria-pressed", String(!showAll && button.dataset.phase === phase));
  });
  rows.forEach(row => { row.hidden = !showAll && row.dataset.stage !== phase; });
  allWeeks.setAttribute("aria-expanded", String(showAll));
  allWeeks.firstChild.textContent = showAll ? "전체 일정 접기" : "전체 일정 보기";
}
buttons.forEach(button => button.addEventListener("click", () => {
  phase = button.dataset.phase;
  selectPhase(false);
}));
allWeeks.addEventListener("click", () => selectPhase(allWeeks.getAttribute("aria-expanded") !== "true"));
selectPhase(false);

// 현재 구성과 향후 계획은 각각 독립된 그림이다.
const views = document.querySelectorAll(".switcher button");
function displayLab(selected) {
  views.forEach(button => {
    button.setAttribute("aria-pressed", String(button === selected));
    document.getElementById(button.getAttribute("aria-controls")).hidden = button !== selected;
  });
}
views.forEach(button => button.addEventListener("click", () => displayLab(button)));
displayLab(views[0]);

// 로컬 파일과 클립보드 사용이 제한된 브라우저에서는 명령을 직접 선택할 수 있다.
const copyButton = document.querySelector(".copy-code");
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  let resetTimer;
  copyButton.addEventListener("click", async () => {
    const code = document.getElementById("run-code");
    const text = copyButton.querySelector("span");
    try {
      await navigator.clipboard.writeText(code.textContent);
      text.textContent = "복사 완료";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      text.textContent = "직접 복사";
    }
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => { text.textContent = "복사"; }, 2400);
  });
}

// 공개 포트폴리오와 비공개 실습 저장소의 역할을 안내한다.
const dialog = document.querySelector("dialog");
document.querySelector(".git").addEventListener("click", () => dialog.showModal());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
