/* =========================================================
 * 사이트 전체 움직임 (애플 스토어 느낌)
 *  - 스크롤하면 내용이 살짝 아래에서 떠오르며 나타남 (한 번만)
 *  - 사진은 조금 크게 있다가 제자리로 줄어들며 나타남
 * 페이지 넘어가는 효과는 main.js(route)와 style.css(view-transition)에 있어요.
 * 기기에서 '움직임 줄이기'를 켠 사람에게는 아무 효과도 없어요.
 * ========================================================= */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

  // 부드러운 스크롤: 휠을 굴리면 관성 있게 미끄러지듯 (애플 사이트처럼)
  if (window.Lenis) {
    const lenis = window.lenis = new Lenis({ lerp: .09, wheelMultiplier: 1 });
    const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  const SEL = [
    ".home__row .section__label", ".home__row .section__title", ".alumni__lead", ".alumni__card",
    ".home-about__lead", ".home-about__text", ".home-about .more", ".home-meaning", ".home-card",
    ".home-gallery__head", ".home-gallery__item",
    ".sub__content .section__label", ".sub__content .section__title", ".sub__content .section__subtitle",
    ".about__body p", ".person", ".stat", ".card", ".roadmap__step", ".timeline__item", ".feature",
    ".history__intro", ".gallery__item", ".meaning__quote", ".meaning__body p", ".meaning__note",
    ".apply__lines", "#applyBtn",
  ].join(",");

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      io.unobserve(en.target);
    });
  }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });

  function scan() {
    document.querySelectorAll(SEL).forEach((n) => {
      if (n.dataset.rv) return;
      n.dataset.rv = "1";
      // 같은 줄에 있는 것끼리는 조금씩 늦게 (최대 6번째까지)
      const sibs = [...n.parentElement.children];
      n.style.setProperty("--rv-d", Math.min(sibs.indexOf(n), 6) * 70 + "ms");
      n.classList.add("rv");
      io.observe(n);
    });
  }
  scan();
  addEventListener("hashchange", () => requestAnimationFrame(scan));
})();
