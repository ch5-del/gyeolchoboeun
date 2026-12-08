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
  /** "**강조**"가 들어간 문장을 강조 태그로 바꿔줌 */
  const rich = (text) => String(text).split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? el("strong", { class: "hl" }, part) : part));
  const telHref = (n) => "tel:" + String(n).replace(/[^0-9+]/g, "");

  /* ---------- 단순 텍스트 바인딩 ---------- */
  document.querySelectorAll("[data-bind]").forEach((node) => {
    const v = get(node.dataset.bind);
    if (v != null) node.textContent = v;
  });
  if (C.site && C.site.fullName) document.title = C.site.fullName;

  /* ---------- 상단 메뉴 (마우스를 올리면 하위 메뉴가 펼쳐짐) ---------- */
  const MENU = (C.menu || []).filter((g) => g.pages && g.pages.length);
  const PAGES = {};
  MENU.forEach((g) => g.pages.forEach((p) => { PAGES[p.id] = Object.assign({}, p, { group: g }); }));
  fill($("#gnb"), MENU.map((g, gi) =>
    el("li", { class: "gnb__item", "data-group": gi },
      el("a", { class: "gnb__top", href: "#/" + g.pages[0].id }, g.title),
      el("ul", { class: "gnb__sub" }, g.pages.map((p) =>
        el("li", null, el("a", { href: "#/" + p.id, "data-page": p.id }, p.title)))))
  ));
  const maxSub = Math.max(1, ...MENU.map((g) => g.pages.length));
  document.documentElement.style.setProperty("--mega-h", (maxSub * 38 + 44) + "px");

  /* ---------- 히어로 ---------- */
  if (C.hero) {
    const b = $("#heroBtn");
    b.textContent = C.hero.buttonText;
    const link = C.hero.buttonLink || "#apply";
    b.href = link;
    if (/^https?:/.test(link)) { b.target = "_blank"; b.rel = "noopener"; }
  }

  /* 히어로 배경 사진 슬라이드 (content.js의 hero.photos) */
  const heroPhotos = ((C.hero && C.hero.photos) || []).map((p) => (typeof p === "string" ? p : p.src)).filter(Boolean);
  if (heroPhotos.length) {
    $("#hero").classList.add("hero--photo");
    const slides = heroPhotos.map((src) => el("div", { class: "hero__slide", style: 'background-image:url("' + src + '")' }));
    fill($("#heroSlides"), slides);
    const dots = heroPhotos.length > 1
      ? heroPhotos.map((_, i) => el("button", { type: "button", class: "hero__dot", "aria-label": (i + 1) + "번째 사진 보기" }))
      : [];
    fill($("#heroDots"), dots);
    let idx = 0, timer = null;
    const go = (i) => {
      slides[idx].classList.remove("is-active"); if (dots[idx]) dots[idx].classList.remove("is-active");
      idx = (i + slides.length) % slides.length;
      slides[idx].classList.add("is-active"); if (dots[idx]) dots[idx].classList.add("is-active");
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const play = () => {
      clearInterval(timer);
      if (slides.length > 1 && !still) timer = setInterval(() => go(idx + 1), (C.hero.photoInterval || 6) * 1000);
    };
    dots.forEach((d, i) => d.addEventListener("click", () => { go(i); play(); }));
    go(0); play();
  }

  /* ---------- 소개 ---------- */
  if (C.about) {
    fill($("#aboutBody"), (C.about.paragraphs || []).map((p) => el("p", null, rich(p))));
    const people = C.about.people || [];
    fill($("#aboutPeople"), people.map((p) =>
      el("li", { class: "person" },
        el("span", { class: "person__role" }, p.role),
        el("strong", { class: "person__name" }, p.name),
        p.phone ? el("a", { class: "person__phone", href: telHref(p.phone) }, p.phone) : null)
    ));
    if (!people.length) $("#aboutPeople").remove();
    const stats = C.about.stats || [];
    fill($("#aboutStats"), stats.map((s) =>
      el("li", { class: "stat" }, el("strong", null, s.value), el("span", null, s.label))
    ));
    if (!stats.length) $("#aboutStats").remove();
  }

  /* ---------- 결초보은이란? ---------- */
  if (C.meaning) {
    const q = $("#meaningQuote");
    q.replaceChildren(...String(C.meaning.quote || "").split(" / ").flatMap((line, i) => (i ? [el("br"), line] : [line])));
    if (!C.meaning.quote) q.remove();
    fill($("#meaningBody"), (C.meaning.paragraphs || []).map((p) => el("p", null, rich(p))));
    const n = $("#meaningNote");
    if (C.meaning.note) n.replaceChildren(...rich(C.meaning.note)); else n.remove();
  } else {
    const sec = $("#meaning"); if (sec) sec.remove();
  }

  /* ---------- 목표 ---------- */
  if (C.goals) {
    fill($("#goalsList"), C.goals.items.map((g, i) =>
      el("article", { class: "card card--goal" },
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
          el("p", null, s.desc),
          s.note ? el("p", { class: "roadmap__note" }, s.note) : null))
    ));
  }

  /* ---------- 교육과정 ---------- */
  if (C.curriculum) {
    fill($("#curriculumList"), C.curriculum.courses.map((c, i) =>
      el("article", { class: "card card--course" },
        el("div", { class: "card__head" },
          el("h3", { class: "card__title" }, c.title)),
        el("ul", { class: "bullets" }, (c.bullets || []).map((b) => el("li", null, b))))
    ));
  }

  /* ---------- 연혁 ---------- */
  if (C.history) {
    const hi = $("#historyIntro");
    if (C.history.intro) hi.replaceChildren(...rich(C.history.intro)); else hi.remove();
    const hf = $("#historyFeature"), h = C.history.highlight;
    if (h) {
      fill(hf, [
        el("div", { class: "feature__head" },
          h.badge ? el("span", { class: "feature__badge" }, h.badge) : null,
          el("h3", { class: "feature__title" }, h.title)),
        ...(h.paragraphs || []).map((p) => el("p", null, rich(p))),
      ]);
    } else hf.remove();
    fill($("#historyList"), C.history.years.map((y) =>
      el("li", { class: "timeline__item" },
        el("span", { class: "timeline__year" }, y.year),
        el("ul", { class: "timeline__events" }, y.events.map((e) => el("li", null, e))))
    ));
  }

  /* 섹션 제목 위 영어 라벨 (content.js의 각 섹션 label) */
  ["about", "meaning", "goals", "roadmap", "curriculum", "history", "gallery", "apply"].forEach((id) => {
    const label = C[id] && C[id].label;
    const title = document.querySelector("#" + id + " .section__title");
    if (label && title) title.before(el("p", { class: "section__label" }, label));
  });

  /* ---------- 메인 화면 요약 블록 ---------- */
  const more = (href, text) => el("a", { class: "more", href }, text || "자세히 보기");
  const lines = (q) => String(q || "").split(" / ").flatMap((l, i) => (i ? [el("br"), l] : [l]));
  const titleOf = (id, fallback) => (PAGES[id] && PAGES[id].title) || fallback;
  const homeCard = (opt) => el("article", { class: "home-card" + (opt.cls ? " " + opt.cls : "") },
    el("div", { class: "home-card__head" },
      el("div", null,
        el("p", { class: "home-card__label" }, opt.label),
        el("h3", { class: "home-card__title" }, opt.title)),
      opt.href ? el("a", { class: "home-card__plus", href: opt.href, "aria-label": opt.title + " 더보기" }, "+") : null),
    el("div", { class: "home-card__body" }, opt.body));

  const homeRows = [];
  // 맨 앞: 선배님들은 지금
  const al = C.alumni;
  if (al && ((al.people || []).length || (al.companies || []).length)) {
    const cos = al.companies || [];
    homeRows.push(el("section", { class: "home__row home__row--tint" },
      el("div", { class: "container" },
        al.label ? el("p", { class: "section__label" }, al.label) : null,
        el("h2", { class: "section__title" }, al.title),
        cos.length ? el("p", { class: "alumni__lead" },
          "졸업생 선배님들은 ", el("strong", null, cos.join(", ")), " 등에서 일하고 있어요.") : null,
        (al.people || []).length ? el("div", { class: "alumni" }, al.people.map((a) =>
          el("figure", { class: "alumni__card" },
            a.photo ? el("img", { class: "alumni__photo", src: a.photo, alt: a.name + " 선배님", loading: "lazy" })
              : el("div", { class: "alumni__photo alumni__photo--empty", "aria-hidden": "true" }, a.name.slice(0, 1)),   // 사진 없으면 이름 첫 글자
            el("figcaption", { class: "alumni__info" },
              el("span", { class: "alumni__name" }, a.name, el("small", null, " 선배님")),
              a.company ? el("span", { class: "alumni__company" }, a.company) : null,
              a.role ? el("span", { class: "alumni__role" }, a.role) : null,
              a.note ? el("span", { class: "alumni__note" }, a.note) : null)))) : null)));
  }
  // 1줄: 동아리 소개 + 결초보은이란
  if (C.about) {
    const ps = C.about.paragraphs || [];
    homeRows.push(el("section", { class: "home__row" },
      el("div", { class: "container home__intro" },
        el("div", { class: "home-about" },
          el("p", { class: "section__label" }, C.about.label || "ABOUT US"),
          el("h2", { class: "section__title" }, C.about.title),
          ps[0] ? el("p", { class: "home-about__lead" }, rich(ps[0])) : null,
          ps[1] ? el("p", { class: "home-about__text" }, rich(ps[1])) : null,
          more("#/about")),
        C.meaning ? el("a", { class: "home-meaning", href: "#/meaning" },
          el("p", { class: "home-meaning__label" }, C.meaning.label || ""),
          el("p", { class: "home-meaning__q" }, lines(C.meaning.quote)),
          el("span", { class: "home-meaning__more" }, "자세히 보기")) : null)));
  }
  // 2줄: 연혁 / 교육과정 / 지원하기 카드
  const cards = [];
  if (C.history) cards.push(homeCard({
    label: C.history.label, title: titleOf("history", C.history.title), href: "#/history",
    body: el("ul", { class: "home-hist" }, (C.history.years || []).slice(0, 5).map((y) =>
      el("li", null, el("strong", null, y.year), el("span", null, (y.events || [])[0] || "")))),
  }));
  if (C.curriculum) cards.push(homeCard({
    label: C.curriculum.label, title: titleOf("curriculum", C.curriculum.title), href: "#/curriculum",
    body: el("ol", { class: "home-list" }, (C.curriculum.courses || []).slice(0, 5).map((c, i) =>
      el("li", null, el("span", null, pad(i + 1)), c.title))),
  }));
  if (C.apply) cards.push(homeCard({
    cls: "home-card--apply", label: C.apply.label, title: C.apply.title, href: "#/apply",
    body: [
      ...(C.apply.lines || []).map((l) => el("p", null, rich(l))),
      el("a", { class: "btn btn--accent", href: C.apply.formUrl || "#", target: "_blank", rel: "noopener" }, C.apply.buttonText),
    ],
  }));
  if (cards.length) homeRows.push(el("section", { class: "home__row home__row--tint" },
    el("div", { class: "container home-cards" }, cards)));
  // 3줄: 활동 사진 미리보기
  const homePhotos = ((C.gallery && C.gallery.photos) || []).slice(0, 4);
  if (homePhotos.length) homeRows.push(el("section", { class: "home__row" },
    el("div", { class: "container" },
      el("div", { class: "home-gallery__head" },
        el("div", null,
          el("p", { class: "section__label" }, C.gallery.label || "GALLERY"),
          el("h2", { class: "section__title" }, C.gallery.title)),
        more("#/gallery", "더보기")),
      el("div", { class: "home-gallery" }, homePhotos.map((ph) =>
        el("a", { class: "home-gallery__item", href: "#/gallery", "aria-label": ph.caption || C.gallery.title },
          el("img", { src: ph.src, alt: ph.caption || "", loading: "lazy" })))))));
  fill($("#homeBlocks"), homeRows);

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
    fill($("#applyLines"), (C.apply.lines || []).map((l) => el("p", null, rich(l))));
    const a = $("#applyBtn");
    a.textContent = C.apply.buttonText;
    a.href = C.apply.formUrl || "#";
    if (C.apply.formQr) a.after(el("figure", { class: "apply__qr" },
      el("img", { src: C.apply.formQr, alt: "지원 구글폼 QR 코드", width: 140, height: 140 }),
      el("figcaption", null, "카메라로 찍으면 지원서로 바로 연결됩니다")));
  }

  /* ---------- 푸터 ---------- */
  if (C.footer) {
    const m = $("#footerEmail");
    if (C.footer.email) { m.textContent = C.footer.email; m.href = "mailto:" + C.footer.email; }
    else m.remove();   // 이메일이 비어 있으면 표시 안 함
    const ph = $("#footerPhone"), ct = C.footer.contact;
    if (ct && ct.phone) { ph.textContent = (ct.label ? ct.label + " · " : "") + ct.phone; ph.href = telHref(ct.phone); }
    else ph.remove();
    fill($("#footerSns"), (C.footer.sns || []).map((s) =>
      el("li", null, el("a", { href: s.url, target: "_blank", rel: "noopener" }, s.label))
    ));
  }

  /* ---------- 상단 메뉴 동작 ---------- */
  const nav = $("#nav"), toggle = $("#navToggle"), gnb = $("#gnb");
  const isMobile = () => window.matchMedia("(max-width: 820px)").matches;
  function setMega(on) { nav.classList.toggle("is-mega", on && !isMobile()); }
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }
  gnb.addEventListener("mouseenter", () => setMega(true));
  nav.addEventListener("mouseleave", () => setMega(false));
  nav.addEventListener("focusin", (e) => { if (gnb.contains(e.target)) setMega(true); });
  nav.addEventListener("focusout", (e) => { if (!nav.contains(e.relatedTarget)) setMega(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { setMega(false); setMenu(false); } });
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));

  /* ---------- 스크롤 시 내비게이션 그림자 ---------- */
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();


  /* ---------- 페이지 전환 (주소 끝 #/about 같은 부분으로 결정) ---------- */
  const homeView = $("#homeView"), subView = $("#subView"), store = $("#pageStore"), subContent = $("#subContent");
  const baseTitle = document.title;
  function markActive(id) {
    const g = id && PAGES[id] ? MENU.indexOf(PAGES[id].group) : -1;
    gnb.querySelectorAll(".gnb__item").forEach((li) => li.classList.toggle("is-active", Number(li.dataset.group) === g));
    gnb.querySelectorAll(".gnb__sub a").forEach((a) => a.classList.toggle("is-active", a.dataset.page === id));
  }
  function route() {
    const id = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const page = PAGES[id], sec = page && document.getElementById(id);
    [...subContent.children].forEach((n) => store.append(n));
    setMenu(false); setMega(false);
    if (!sec) {
      homeView.hidden = false; subView.hidden = true;
      document.title = baseTitle;
      markActive(null);
    } else {
      subContent.append(sec);
      homeView.hidden = true; subView.hidden = false;
      const g = page.group;
      $("#subLabel").textContent = g.label || "";
      $("#subTitle").textContent = g.title;
      $("#lnbTitle").textContent = g.title;
      fill($("#lnbList"), g.pages.map((p) => el("li", null,
        el("a", { href: "#/" + p.id, class: p.id === id ? "is-active" : null, "aria-current": p.id === id ? "page" : null }, p.title))));
      fill($("#crumb"), [el("a", { href: "#/" }, "HOME"), el("span", null, g.title), el("strong", null, page.title)]);
      document.title = page.title + " | " + baseTitle;
      markActive(id);
    }
    if (window.lenis) window.lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }
  // 페이지가 넘어갈 때: 메뉴는 그대로, 내용만 부드럽게 바뀜 (지원하는 브라우저에서)
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.addEventListener("hashchange", () => {
    if (document.startViewTransition && !calm) document.startViewTransition(route);
    else route();
  });

  route(); // 처음 열었을 때 주소에 맞는 화면 표시
})();
