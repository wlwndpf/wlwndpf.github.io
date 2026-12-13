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
  if (window.innerWidth > 760) menu(false);
  highlight();
});
window.addEventListener("load", highlight);
window.addEventListener("hashchange", highlight);
document.querySelectorAll("details").forEach(item => item.addEventListener("toggle", highlight));

// 1주차 항목은 자바스크립트가 꺼져도 본문에 남는다.
const panel = document.querySelector(".phase");
const phaseTitle = panel.querySelector("h3");
const phaseText = panel.querySelector("p");
const detailLink = panel.querySelector("a");
const plans = [
  [phaseTitle.textContent, phaseText.textContent],
  ["실습용 웹앱과 요청 기록", "격리한 웹앱에서 정상 요청과 실습용 이벤트가 어떤 차이를 남기는지 비교합니다. 다음 단계에서 쓸 로그 항목을 정합니다."],
  ["로그 수집과 탐지 규칙", "수집 에이전트와 서버를 연결하고, 여러 이벤트를 한곳에서 검색하는 SIEM을 만듭니다. 규칙에 따라 발생한 경보를 대시보드에 표시합니다."],
  ["머신러닝으로 이상 징후 찾기", "실습 데이터를 학습용과 평가용으로 나눕니다. 규칙이 놓친 사례와 모델의 오탐을 비교하고 결과를 SIEM에서 함께 확인합니다."],
  ["대응 절차와 자동화", "경보 확인, 담당자 승인, 대응과 복구 순서를 플레이북으로 정리합니다. 자동화한 단계와 담당자의 판단은 사건별로 기록합니다."],
  ["투자자를 위한 최종 시연", "같은 상황에서 탐지와 대응에 걸린 시간, 오탐 건수를 비교합니다. 검증한 개선점과 남은 위험을 포트폴리오로 설명합니다."]
];
const buttons = [...document.querySelectorAll("[data-phase]")];
const future = document.createElement("span");
future.className = "later";
future.textContent = "진행 예정";
future.hidden = true;
panel.append(future);
buttons.forEach((button, index) => {
  button.addEventListener("click", () => {
    buttons.forEach(other => other.setAttribute("aria-pressed", String(other === button)));
    phaseTitle.textContent = plans[index][0];
    phaseText.textContent = plans[index][1];
    detailLink.hidden = index !== 0;
    future.hidden = index === 0;
  });
});

// 공개 포트폴리오와 비공개 실습 저장소의 역할을 안내한다.
const dialog = document.querySelector("dialog");
document.querySelector(".git").addEventListener("click", () => dialog.showModal());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
