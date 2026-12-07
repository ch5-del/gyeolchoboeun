/* =========================================================
 * 메인 첫 화면: 풀숲을 헤치면 결초보은(結草報恩)의 뜻이 나타남
 *
 * 풀숲을 누르면 (또는 잠시 기다리면 저절로) 한 번 재생돼요
 *  - 누르기, 탭, 엔터/스페이스, 마우스 휠 중 아무거나로 시작
 *  - 재생 중에 한 번 더 누르면 바로 끝 화면으로
 *  - 같은 방문에서 다시 메인에 오면 끝 화면부터 보여줌
 *  1) 풀숲이 바람에 흔들리고, 가운데가 바스락거림
 *  2) 풀이 가운데부터 양옆으로 갈라짐
 *  3) 결 · 초 · 보 · 은 네 글자가 나타나고, 한 글자씩 한자와 뜻이 켜짐
 *  4) "풀을 묶어 은혜를 갚다" + 풀 두 가닥이 묶이며 밑줄이 됨
 *  5) 소개 문구, 지원하기 버튼
 * 글자와 뜻은 content.js의 hero.chars / hero.phrase / hero.phraseNote에서 바꿀 수 있어요.
 * ========================================================= */
(() => {
  const C = CONTENT.hero || {};
  const intro = document.getElementById("hero");
  if (!intro || !intro.classList.contains("intro")) return;

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (p, a, b) => clamp((p - a) / (b - a));       // p가 a~b 사이에서 0 → 1
  const ease = (t) => 1 - Math.pow(1 - t, 3);                 // 빠르게 시작해 부드럽게 멈춤
  const easeIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const $ = (s) => intro.querySelector(s);

  /* ---------- 글자 만들기 ---------- */
  const chars = C.chars || [];
  const name = $("#introName");
  const cols = chars.map((c) => {
    const col = document.createElement("span");
    col.className = "intro__col";
    col.innerHTML = '<span class="intro__ko"></span><span class="intro__hj"></span><span class="intro__mn"></span>';
    col.children[0].textContent = c.ko;
    col.children[1].textContent = c.hanja || "";
    col.children[2].textContent = c.mean || "";
    name.append(col);
    return { col, ko: col.children[0], hj: col.children[1], mn: col.children[2] };
  });
  const big = $("#introBig");
  const bigs = chars.map((c) => { const sp = document.createElement("span"); sp.textContent = c.hanja || ""; big.append(sp); return sp; });
  $("#introPhrase").textContent = C.phrase || "";
  $("#introNote").textContent = C.phraseNote || "";
  const strands = [...document.querySelectorAll(".intro__strands path")], band = [...document.querySelectorAll(".intro__band path")];

  /* ---------- 풀 ---------- */
  const back = $("#grassBack"), front = $("#grassFront");
  const bctx = back.getContext("2d"), fctx = front.getContext("2d");
  const stage = $(".intro__stage");
  let W = 0, H = 0, blades = [];
  const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999 };
  const rnd = (a, b) => a + Math.random() * (b - a);
  // 깊이별 풀. 참고: Dribbble "grass night"(Gajaparan Soma) — 어둠 속에서 풀 끝만 빛을 받아 반짝임,
  // Hallie Rose Taylor 풀 — 잎 한쪽 면이 밝은 두 톤. 덤불 단위로 모여 자람. tips 마지막 색은 마른 풀
  // glow: 빛 받은 끝 색, rim: 잎 가장자리 빛 세기
  const LAYERS = [
    { count: .9,  len: [.28, .50], w: [3, 6],  base: "#1a170a", tips: ["#45531d", "#4f5c22", "#575026"], glow: "#6f7a3c", rim: 0 },
    { count: 1.0, len: [.40, .68], w: [4, 8],  base: "#222c0e", tips: ["#6c9330", "#7ca53a", "#8a8c3c"], glow: "#b3cc78", rim: .25 },
    { count: 1.1, len: [.52, .92], w: [5, 10], base: "#2c3f14", tips: ["#8fbb45", "#a2cb58", "#b4d66c", "#bdb672"], glow: "#eef5c8", rim: .55 },
  ];

  function build() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = stage.clientWidth; H = stage.clientHeight;
    const small = W < 700;
    [back, front].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
    [bctx, fctx].forEach((c) => { c.setTransform(dpr, 0, 0, dpr, 0, 0); });
    blades = [];
    const perPx = W < 700 ? .22 : .16;
    LAYERS.forEach((L, li) => {
      const n = Math.round(W * perPx * L.count);
      let cx = 0, cLean = 0, cLen = 1, left = 0;
      for (let i = 0; i < n; i++) {
        // 5~9가닥씩 한 덤불: 덤불끼리는 기울기·키가 비슷함
        if (left-- <= 0) { cx = rnd(-40, W + 40); cLean = rnd(-.14, .14); cLen = rnd(.8, 1.1); left = 4 + (Math.random() * 5 | 0); }
        const x = cx + rnd(-16, 16), tip = L.tips[(Math.random() * L.tips.length) | 0];
        blades.push({
          layer: li, x, y: H + rnd(4, 26),
          len: H * rnd(L.len[0], L.len[1]) * cLen, w: rnd(L.w[0], L.w[1]),
          base: L.base, tip, rim: small ? 0 : L.rim,
          // 휴대폰에선 풀 끝만 밝으면 몸통이 배경에 묻혀 끝이 점처럼 떠 보임 → 앞줄만 살짝 빛나게
          glow: small && li < 2 ? tip : L.glow,
          phase: rnd(0, Math.PI * 2), speed: rnd(.8, 1.25), lean: cLean + (x - cx) * .004 + rnd(-.05, .05),
          side: x < W / 2 ? -1 : 1, dist: Math.min(1, Math.abs(x - W / 2) / (W / 2)), bend: 0,
        });
      }
    });
    blades.sort((a, b) => a.layer - b.layer || a.len - b.len);
  }

  // 끝으로 갈수록 더 휘는 가는 풀잎 하나
  function drawBlade(ctx, b, angle, drop) {
    const seg = 7;
    let x = b.x, y = b.y + drop, a = 0;
    const L = [], R = [];
    for (let i = 0; i <= seg; i++) {
      const s = i / seg, w = b.w * (1 - s) * (1 - s * .15);
      const nx = Math.cos(a), ny = Math.sin(a);
      L.push(x - nx * w / 2, y - ny * w / 2);
      R.push(x + nx * w / 2, y + ny * w / 2);
      a = angle * Math.pow(s + 1 / seg, 1.6);
      x += Math.sin(a) * (b.len / seg);
      y -= Math.cos(a) * (b.len / seg);
    }
    ctx.beginPath();
    ctx.moveTo(L[0], L[1]);
    for (let i = 2; i < L.length; i += 2) ctx.lineTo(L[i], L[i + 1]);
    for (let i = R.length - 2; i >= 0; i -= 2) ctx.lineTo(R[i], R[i + 1]);
    ctx.closePath();
    const g = ctx.createLinearGradient(b.x, b.y + drop, x, y);
    g.addColorStop(0, b.base);
    g.addColorStop(.22, b.base);
    g.addColorStop(.78, b.tip);
    g.addColorStop(1, b.glow);
    ctx.fillStyle = g;
    ctx.fill();
    // 빛 받는 쪽 가장자리 한 줄 (끝으로 갈수록 밝게)
    if (b.rim) {
      const r = ctx.createLinearGradient(b.x, b.y + drop, x, y);
      r.addColorStop(.3, "rgba(238,245,200,0)");
      r.addColorStop(1, `rgba(238,245,200,${b.rim})`);
      ctx.beginPath();
      ctx.moveTo(L[0], L[1]);
      for (let i = 2; i < L.length; i += 2) ctx.lineTo(L[i], L[i + 1]);
      ctx.strokeStyle = r;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // 처음 들어오면 가운데 풀숲이 한 번 바스락 (뭔가 있다는 신호)
  const t0 = performance.now();
  const rustle = (b, t) => {
    const s = (t - t0) / 1000;
    if (s < .5 || s > 1.9) return 0;
    const env = Math.sin(Math.PI * (s - .5) / 1.4);
    const near = Math.exp(-Math.pow((b.x - W / 2) / (W * .12), 2));
    return env * near * Math.sin(s * 38 + b.phase) * .22;
  };

  /* ---------- 재생 (시간에 따라 진행) ----------
   * 각 장면 길이: 풀 갈라짐·글자 등장 2.2초 → 한 글자씩 뜻 3.2초 → 마무리 2초 */
  const KEYS = [[0, 0], [2.2, .36], [5.4, .70], [7.4, 1]];
  let playStart = null;
  const seen = (() => { try { return sessionStorage.getItem("introSeen") === "1"; } catch (e) { return false; } })();
  if (still || seen) playStart = -Infinity;
  function play() {
    if (playStart === -Infinity) return;
    if (playStart !== null) { playStart = -Infinity; return; }   // 재생 중 다시 누르면 끝으로
    playStart = performance.now();
    try { sessionStorage.setItem("introSeen", "1"); } catch (e) { /* 저장 못 해도 괜찮음 */ }
  }
  const progress = (t) => {
    if (playStart === null) return 0;
    const sec = (t - playStart) / 1000;
    for (let i = 1; i < KEYS.length; i++) {
      const [s0, p0] = KEYS[i - 1], [s1, p1] = KEYS[i];
      if (sec <= s1) return p0 + (p1 - p0) * clamp((sec - s0) / (s1 - s0));
    }
    return 1;
  };
  // 선이 k만큼 그려짐. 0이면 아예 숨겨서 점이 안 남게
  const drawLine = (el, k) => { el.style.visibility = k > .001 ? "visible" : "hidden"; el.style.strokeDashoffset = 1.05 - k * 1.05; };
  const show = (el, k, y = 10) => { el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * y}px)`; };
  const eyebrow = $(".intro__eyebrow"), phrase = $("#introPhrase"), note = $("#introNote");
  const sub = $(".intro__sub"), cta = $(".intro__cta"), hint = $("#introHint");
  const N = cols.length || 1;

  function frame(t) {
    raf = 0;
    const p = progress(t);
    stage.classList.toggle("is-waiting", playStart === null);
    const sec = t / 1000;
    mouse.sx += (mouse.x - mouse.sx) * .18;
    mouse.sy += (mouse.y - mouse.sy) * .18;

    /* 풀 */
    bctx.clearRect(0, 0, W, H);
    fctx.clearRect(0, 0, W, H);
    for (const b of blades) {
      // 바람 (참고: gskinner "Cut by the wind" — 전체 바람 + 풀밭을 가로질러 지나가는 돌풍 물결)
      const gust = Math.max(0, Math.sin(b.x * .005 - sec * 1.5) * .6 + Math.sin(b.x * .0021 - sec * .7 + 1.3) * .4);
      const wind = Math.sin(sec * .5) * .04 + gust * gust * .2 * (.6 + b.layer * .2)
        + Math.sin(sec * 2.6 * b.speed + b.phase) * .018 * (1 + b.layer * .5);
      const tipX = b.x + Math.sin(b.lean) * b.len * .6, midY = b.y - b.len * .55;
      const dx = tipX - mouse.sx, dy = midY - mouse.sy;
      const near = Math.exp(-(dx * dx) / 9800) * (mouse.sy > b.y - b.len ? 1 : 0) * Math.exp(-(dy * dy) / 135000);
      const target = near * Math.sign(dx || 1) * .75;
      b.bend += (target - b.bend) * (Math.abs(target) > Math.abs(b.bend) ? .35 : .06);
      const part = easeIO(range(p, .03 + b.dist * .2, .28 + b.dist * .2));
      const angle = b.lean + wind + b.bend + rustle(b, t) + b.side * part * (1.25 - b.dist * .35);
      const drop = part * (b.layer === 2 ? H * .6 : H * .28) * (1 - b.dist * .4);
      drawBlade(b.layer === 2 ? fctx : bctx, b, angle, drop);
    }

    /* 글자: 나타나기 → 한 글자씩 뜻 켜기 → 모두 켜기 */
    show(eyebrow, ease(range(p, .14, .26)));
    const focusOn = range(p, .36, .40) * (1 - range(p, .66, .70));
    const active = clamp(Math.floor((p - .40) / (.26 / N)), 0, N - 1);
    cols.forEach((c, i) => {
      const k = ease(range(p, .18 + i * .03, .32 + i * .03));
      const dim = focusOn * (i === active ? 0 : .7);
      c.ko.style.opacity = k * (1 - dim);
      c.ko.style.transform = `translateY(${(1 - k) * 24}px)`;
      c.ko.style.filter = `blur(${(1 - k) * 8}px)`;
      const s = .40 + i * (.26 / N);
      const m = ease(range(p, s, s + .05));
      show(c.hj, m * (1 - dim), 8);
      show(c.mn, m * (1 - dim), 8);
      c.col.classList.toggle("is-active", focusOn > .5 && i === active);
      // 뒤 큰 한자: 켜진 글자만, 스크롤하는 동안 천천히 커짐
      if (bigs[i]) {
        const s0 = .40 + i * (.26 / N), s1 = s0 + .26 / N;
        const on = focusOn * range(p, s0 - .01, s0 + .02) * (1 - range(p, s1 - .02, s1 + .01));
        bigs[i].style.opacity = on;
        bigs[i].style.transform = `scale(${.94 + range(p, s0, s1) * .1})`;
      }
    });
    show(phrase, ease(range(p, .68, .76)), 14);
    // 풀 가닥이 아래에서 위로 자라고 → 고리 하나가 감아 묶음
    strands.forEach((el, i) => drawLine(el, easeIO(range(p, .70 + i * .012, .78 + i * .012))));
    band.forEach((el) => drawLine(el, easeIO(range(p, .79, .87))));
    show(note, ease(range(p, .76, .84)));
    show(sub, ease(range(p, .84, .91)));
    show(cta, ease(range(p, .88, .95)));
    hint.classList.toggle("is-on", playStart === null && t - t0 > 1900);
    if (playStart === null && t - t0 > 4500) play();   // 아무것도 안 하면 저절로 시작

    if (running) raf = requestAnimationFrame(frame);
  }

  // 화면에 보일 때만 그림 (다른 페이지에 있거나 아래로 내려가면 멈춤)
  let running = false, raf = 0;
  const start = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop())).observe(stage);
  } else start();

  // 시작: 풀숲 누르기 / 안내 버튼 / 휠 / 터치로 끌기
  stage.addEventListener("click", (e) => { if (!e.target.closest("a")) play(); });
  addEventListener("wheel", () => { if (playStart === null && !document.getElementById("homeView").hidden && scrollY < 10) play(); }, { passive: true });
  addEventListener("touchmove", () => { if (playStart === null && !document.getElementById("homeView").hidden && scrollY < 10) play(); }, { passive: true });

  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  // 손가락을 떼면 풀이 계속 눌려 있지 않게
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") mouse.x = mouse.y = -9999; }, { passive: true });
  // 휴대폰은 스크롤할 때 주소창이 숨었다 나오며 높이만 바뀜 → 너비가 바뀔 때만 풀을 새로 심음
  let lastW = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lastW) { lastW = innerWidth; build(); } });
  // 다른 페이지에서 돌아오면 크기 다시 재기
  addEventListener("hashchange", () => requestAnimationFrame(() => { if (stage.clientWidth !== W || stage.clientHeight !== H) build(); }));
  build();
})();
