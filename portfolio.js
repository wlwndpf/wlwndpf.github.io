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
  let current = -1;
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
let phase = buttons.find(button => button.getAttribute("aria-pressed") === "true")?.dataset.phase ?? "0";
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
document.querySelectorAll(".copy-code").forEach(copyButton => {
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  let resetTimer;
  copyButton.addEventListener("click", async () => {
    const code = copyButton.closest(".snippet").querySelector("code");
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

});

// 공개 포트폴리오와 비공개 실습 저장소의 역할을 안내한다.
const dialog = document.getElementById("repo-dialog");
document.querySelector(".git").addEventListener("click", () => dialog.showModal());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});


// 같은 화면에서 콘솔 캡처를 바꿔 보거나 원본 크기로 확대한다.
const captureModal = document.querySelector(".capture-dialog");
const imageBox = captureModal.querySelector(".preview-area");
const zoom = captureModal.querySelector(".zoom");
const shots = [...document.querySelectorAll(".enlarge")];
let selectedShot = 0;
function setZoom(enlarged) {
  imageBox.classList.toggle("actual", enlarged);
  imageBox.scrollTo(0, 0);
  zoom.textContent = enlarged ? "화면에 맞추기" : "원본 크기";
}
function viewShot(index) {
  selectedShot = index;
  const card = shots[index].closest("figure");
  document.getElementById("capture-title").textContent = card.querySelector("figcaption b").textContent;
  imageBox.replaceChildren(card.querySelector("img").cloneNode());
  setZoom(false);
  if (!captureModal.open) captureModal.showModal();
}
shots.forEach((button, index) => button.addEventListener("click", () => viewShot(index)));
captureModal.querySelector(".swap").addEventListener("click", () => viewShot((selectedShot + 1) % shots.length));
zoom.addEventListener("click", () => setZoom(!imageBox.classList.contains("actual")));
captureModal.addEventListener("click", event => {
  if (event.target !== captureModal) return;
  const area = captureModal.getBoundingClientRect();
  if (event.clientX < area.left || event.clientX > area.right ||
      event.clientY < area.top || event.clientY > area.bottom) captureModal.close();
});

// Python 테스트의 세 사례를 설명하는 로컬 예시. 요청을 보내거나 실습 결과를 바꾸지 않는다.
const examples = document.querySelectorAll("[data-sample]");
function compareSample(choice) {
  examples.forEach(button => button.setAttribute("aria-pressed", String(button === choice)));
  const outside = choice.dataset.sample === "outside";
  const length = choice.dataset.sample === "short" ? 8 : 3;
  const received = "ok\n";
  const oldPass = received === "ok\n";
  const newPass = oldPass && received.length === length;
  const verdict = pass => pass ? "정상 처리" : "응답 거부";
  document.getElementById("sample-input").textContent = outside
    ? "랩 설정 없이 클라이언트를 실행한 상황입니다."
    : "헤더가 예고한 길이는 " + length + "바이트이고 실제 본문은 3바이트입니다.";
  document.getElementById("sample-before").textContent = outside ? "모의 호출 1회" : verdict(oldPass);
  document.getElementById("sample-after").textContent = outside ? "모의 호출 0회" : verdict(newPass);
  document.getElementById("sample-why").textContent = outside
    ? "수정한 점검기는 실행 조건을 먼저 확인해 연결 객체를 만들기 전에 종료합니다."
    : newPass ? "상태 코드와 본문, 예고한 길이가 모두 일치해 두 점검기가 같은 판정을 내립니다."
    : "초안은 읽은 본문만 보았습니다. 수정본은 길이 헤더와 실제 본문을 함께 확인합니다.";
}
examples.forEach(button => button.addEventListener("click", () => compareSample(button)));

// 공개된 실습 결과만 전환한다. 계정, 저장소, 네트워크를 사용하지 않는다.
(() => {
  const viewer = document.getElementById('week02-session');
  if (!viewer) return;
  const entries = [...viewer.querySelectorAll('[data-step]')];
  const details = [...viewer.querySelectorAll('.ws-detail')];
  const choose = i => {
    entries.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));
    details.forEach((el,k)=>el.hidden=k!==i);
  };
  entries.forEach((item,i)=>{
    item.addEventListener('click',()=>choose(i));
    item.addEventListener('keydown',e=>{
      const move = {ArrowRight:1,ArrowLeft:-1,Home:-i,End:entries.length-i-1}[e.key];
      if (move===undefined) return;
      e.preventDefault();
      const index=(i+move+entries.length)%entries.length;
      entries[index].focus();
      choose(index);
    });
  });
  choose(7);
  viewer.querySelector('.ws-steps').hidden=false;
})();
