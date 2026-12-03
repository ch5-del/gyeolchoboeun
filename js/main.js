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
  const more = (href, text) => el("a", { class: "more", href }, text || "자세히 보기", el("span", { "aria-hidden": "true" }, " →"));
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
          el("span", { class: "home-meaning__more" }, (C.meaning.title || "") + " →")) : null)));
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
  }

  /* ---------- 푸터 ---------- */
  if (C.footer) {
    const m = $("#footerEmail");
    m.textContent = C.footer.email;
    m.href = "mailto:" + C.footer.email;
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

  /* 히어로 아래 화살표: 요약 블록으로 스크롤 */
  const heroScroll = $("#heroScroll");
  if (heroScroll) heroScroll.addEventListener("click", (e) => {
    e.preventDefault();
    $("#homeBlocks").scrollIntoView({ behavior: "smooth" });
  });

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
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  window.addEventListener("hashchange", route);

  /* =======================================================
   * 움직임 효과
   * ======================================================= */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("#hero");

  /* ---------- 스크롤하면 나타나기 ---------- */
  function markReveal(selector, opts) {
    document.querySelectorAll(selector).forEach((node, i) => {
      node.classList.add("reveal");
      if (opts && opts.variant) node.classList.add("reveal--" + opts.variant);
      if (opts && opts.stagger) node.style.setProperty("--d", (i % opts.stagger.every) * opts.stagger.step + "s");
    });
  }
  markReveal(".home-about > *", { stagger: { every: 10, step: .1 } });
  markReveal(".home-meaning", { variant: "zoom" });
  markReveal(".home-card", { stagger: { every: 3, step: .15 } });
  markReveal(".home-gallery__item", { variant: "zoom", stagger: { every: 4, step: .08 } });
  markReveal(".section__label");
  markReveal(".section__title");
  markReveal(".section__subtitle");
  markReveal(".about__body p", { stagger: { every: 10, step: .12 } });
  markReveal(".meaning__quote, #meaningBody p, .meaning__note", { stagger: { every: 3, step: .15 } });
  markReveal(".feature");
  markReveal(".person", { stagger: { every: 10, step: .12 } });
  markReveal(".stat", { stagger: { every: 10, step: .1 } });
  markReveal("#goalsList .card", { stagger: { every: 3, step: .15 } });
  markReveal(".roadmap__step", { stagger: { every: 4, step: .18 } });
  markReveal("#curriculumList .card", { stagger: { every: 2, step: .15 } });
  markReveal(".timeline__item", { variant: "left", stagger: { every: 10, step: .15 } });
  markReveal(".gallery__item", { variant: "zoom", stagger: { every: 4, step: .08 } });
  markReveal(".apply__lines, #applyBtn", { stagger: { every: 2, step: .15 } });
  // 선이 그려지는 컨테이너
  const lineTargets = [$("#roadmapList"), $("#historyList")].filter(Boolean);

  if (reduceMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((n) => n.classList.add("is-visible"));
    lineTargets.forEach((n) => n.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((n) => io.observe(n));
    lineTargets.forEach((n) => io.observe(n));
  }

  /* ---------- 히어로: 마우스 시차 효과 ---------- */
  if (hero && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      hero.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    hero.addEventListener("mouseleave", () => {
      hero.style.setProperty("--mx", 0);
      hero.style.setProperty("--my", 0);
    });
  }

  /* ---------- 히어로: 별자리 점 네트워크 ---------- */
  const canvas = $("#heroCanvas");
  if (canvas && hero && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const LINK = 130;          // 점끼리 선이 이어지는 거리
    const MOUSE_LINK = 180;    // 마우스와 선이 이어지는 거리
    let w = 0, h = 0, dpr = 1, dots = [], running = false, rafId = 0;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(110, Math.round((w * h) / 11000));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 1.8 + 0.8,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        // 마우스 근처 점은 살짝 끌려옴
        const mdx = mouse.x - d.x, mdy = mouse.y - d.y, md = Math.hypot(mdx, mdy);
        if (md < MOUSE_LINK && md > 1) { d.x += mdx / md * 0.35; d.y += mdy / md * 0.35; }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < LINK) {
            ctx.strokeStyle = "rgba(255,255,255," + (0.22 * (1 - dist / LINK)).toFixed(3) + ")";
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const md = Math.hypot(mouse.x - a.x, mouse.y - a.y);
        if (md < MOUSE_LINK) {
          ctx.strokeStyle = "rgba(197,227,132," + (0.5 * (1 - md / MOUSE_LINK)).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      for (const d of dots) {
        ctx.fillStyle = "rgba(255,255,255,.75)";
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }
    }

    function loop() { draw(); rafId = requestAnimationFrame(loop); }
    function start() { if (!running) { running = true; loop(); } }
    function stop() { running = false; cancelAnimationFrame(rafId); }

    resize();
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); if (!running) draw(); }, 150);
    });
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("mouseleave", () => { mouse.x = mouse.y = -9999; });

    if (reduceMotion) {
      draw(); // 움직임 줄이기 설정이면 한 번만 그림
    } else if ("IntersectionObserver" in window) {
      // 히어로가 화면에 보일 때만 움직임 (배터리 절약)
      new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop())).observe(hero);
    } else {
      start();
    }
  }

  route(); // 처음 열었을 때 주소에 맞는 화면 표시
})();
