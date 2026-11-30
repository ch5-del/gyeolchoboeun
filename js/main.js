/* content.js의 CONTENT 객체를 읽어 각 섹션을 그립니다.
 * 내용 수정은 content.js에서 하세요. 이 파일은 건드릴 필요가 없습니다. */
(function () {
  "use strict";
  const C = window.CONTENT || (typeof CONTENT !== "undefined" ? CONTENT : {});
  const $ = (sel) => document.querySelector(sel);
  const pad = (n) => String(n).padStart(2, "0");

  /** 태그 생성 도우미: el("p", {class: "x"}, "텍스트") */
  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null) continue;
      if (k === "class") node.className = v;
      else node.setAttribute(k, v);
    }
    for (const c of children.flat()) {
      if (c == null) continue;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return node;
  }
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : undefined), C);
  const fill = (target, nodes) => { if (target) target.replaceChildren(...nodes); };

  /* ---------- 단순 텍스트 바인딩 ---------- */
  document.querySelectorAll("[data-bind]").forEach((node) => {
    const v = get(node.dataset.bind);
    if (v != null) node.textContent = v;
  });
  if (C.site && C.site.fullName) document.title = C.site.fullName;

  /* 히어로 제목을 한 글자씩 나눠 등장 애니메이션 적용 */
  const heroTitle = $(".hero__title");
  if (heroTitle) {
    const text = heroTitle.textContent;
    heroTitle.setAttribute("aria-label", text);
    heroTitle.replaceChildren(...[...text].map((ch, i) => {
      const s = el("span", { class: "char", "aria-hidden": "true", style: "--i:" + i }, ch === " " ? " " : ch);
      return s;
    }));
  }

  /* ---------- 내비게이션 ---------- */
  fill($("#navMenu"), (C.nav || []).map((n) =>
    el("li", null, el("a", { href: "#" + n.id, "data-target": n.id }, n.label))
  ));

  /* ---------- 히어로 ---------- */
  if (C.hero) {
    const b = $("#heroBtn");
    b.textContent = C.hero.buttonText;
    const link = C.hero.buttonLink || "#apply";
    b.href = link;
    if (/^https?:/.test(link)) { b.target = "_blank"; b.rel = "noopener"; }
  }

  /* ---------- 소개 ---------- */
  if (C.about) {
    fill($("#aboutBody"), (C.about.paragraphs || []).map((p) => el("p", null, p)));
    const stats = C.about.stats || [];
    fill($("#aboutStats"), stats.map((s) =>
      el("li", { class: "stat" }, el("strong", null, s.value), el("span", null, s.label))
    ));
    if (!stats.length) $("#aboutStats").remove();
  }

  /* ---------- 목표 ---------- */
  if (C.goals) {
    fill($("#goalsList"), C.goals.items.map((g, i) =>
      el("article", { class: "card card--goal" },
        el("span", { class: "card__index" }, pad(i + 1)),
        el("h3", { class: "card__title" }, g.title),
        el("p", { class: "card__desc" }, g.desc))
    ));
  }

  /* ---------- 로드맵 ---------- */
  if (C.roadmap) {
    fill($("#roadmapList"), C.roadmap.steps.map((s, i) =>
      el("li", { class: "roadmap__step" },
        el("span", { class: "roadmap__num" }, pad(i + 1)),
        el("div", { class: "roadmap__body" },
          el("span", { class: "tag" }, s.period),
          el("h3", null, s.title),
          el("p", null, s.desc)))
    ));
  }

  /* ---------- 교육과정 ---------- */
  if (C.curriculum) {
    fill($("#curriculumList"), C.curriculum.courses.map((c, i) =>
      el("article", { class: "card card--course" },
        el("div", { class: "card__head" },
          el("span", { class: "card__index" }, pad(i + 1)),
          el("h3", { class: "card__title" }, c.title)),
        el("ul", { class: "bullets" }, (c.bullets || []).map((b) => el("li", null, b))))
    ));
  }

  /* ---------- 연혁 ---------- */
  if (C.history) {
    fill($("#historyList"), C.history.years.map((y) =>
      el("li", { class: "timeline__item" },
        el("span", { class: "timeline__year" }, y.year),
        el("ul", { class: "timeline__events" }, y.events.map((e) => el("li", null, e))))
    ));
  }

  /* ---------- 활동 사진 + 라이트박스 ---------- */
  const photos = (C.gallery && C.gallery.photos) || [];
  fill($("#galleryGrid"), photos.map((p, i) =>
    el("button", { class: "gallery__item", type: "button", "data-index": i, "aria-label": p.caption || "사진 크게 보기" },
      el("img", { src: p.src, alt: p.caption || "", loading: "lazy" }),
      p.caption ? el("span", { class: "gallery__caption" }, p.caption) : null)
  ));

  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCaption");
  let current = 0, lastFocus = null;
  function showPhoto(i) {
    current = (i + photos.length) % photos.length;
    lbImg.src = photos[current].src;
    lbImg.alt = photos[current].caption || "";
    lbCap.textContent = photos[current].caption || "";
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    showPhoto(i);
    lb.hidden = false;
    document.body.classList.add("no-scroll");
    $("#lbClose").focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }
  $("#galleryGrid").addEventListener("click", (e) => {
    const item = e.target.closest(".gallery__item");
    if (item) openLb(Number(item.dataset.index));
  });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", () => showPhoto(current - 1));
  $("#lbNext").addEventListener("click", () => showPhoto(current + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") showPhoto(current - 1);
    if (e.key === "ArrowRight") showPhoto(current + 1);
  });

  /* ---------- 지원하기 ---------- */
  if (C.apply) {
    fill($("#applyLines"), (C.apply.lines || []).map((l) => el("p", null, l)));
    const a = $("#applyBtn");
    a.textContent = C.apply.buttonText;
    a.href = C.apply.formUrl || "#";
  }

  /* ---------- 푸터 ---------- */
  if (C.footer) {
    const m = $("#footerEmail");
    m.textContent = C.footer.email;
    m.href = "mailto:" + C.footer.email;
    fill($("#footerSns"), (C.footer.sns || []).map((s) =>
      el("li", null, el("a", { href: s.url, target: "_blank", rel: "noopener" }, s.label))
    ));
  }

  /* ---------- 햄버거 메뉴 ---------- */
  const nav = $("#nav"), toggle = $("#navToggle"), menu = $("#navMenu");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

  /* ---------- 스크롤 시 내비게이션 그림자 ---------- */
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 현재 섹션 메뉴 강조 ---------- */
  const links = [...menu.querySelectorAll("a")];
  const sections = links.map((a) => document.getElementById(a.dataset.target)).filter(Boolean);
  function highlight() {
    const line = nav.offsetHeight + window.innerHeight * 0.3;
    let active = null;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) active = s.id;
    // 페이지 맨 아래면 마지막 섹션 강조
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      active = sections.length ? sections[sections.length - 1].id : active;
    }
    links.forEach((a) => a.classList.toggle("is-active", a.dataset.target === active));
  }
  window.addEventListener("scroll", highlight, { passive: true });
  window.addEventListener("resize", highlight);
  highlight();
})();
