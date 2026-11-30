/* =========================================================
 * 사이트 내용 파일 (이 파일만 고치면 사이트 내용이 바뀝니다)
 * ---------------------------------------------------------
 * - [대괄호] 부분이 아직 채워야 할 빈칸입니다.
 * - 따옴표(" ") 안의 글자만 바꾸세요.
 * - 목록 항목을 늘리거나 줄이려면 { ... } 덩어리를 통째로
 *   복사/삭제하세요. 항목 사이 쉼표(,)를 꼭 지켜주세요.
 * - 사진은 images/ 폴더에 넣고 경로만 적으면 됩니다.
 * ========================================================= */

const CONTENT = {
  /* ---------- 기본 정보 ---------- */
  site: {
    name: "결초보은",        // 동아리 이름 (내비게이션)
    fullName: "결초보은",    // 브라우저 탭 제목
  },

  /* ---------- 상단 메뉴 (id는 바꾸지 마세요) ---------- */
  nav: [
    { id: "about", label: "소개" },
    { id: "goals", label: "목표" },
    { id: "roadmap", label: "로드맵" },
    { id: "curriculum", label: "교육과정" },
    { id: "history", label: "연혁" },
    { id: "gallery", label: "활동 사진" },
    { id: "apply", label: "지원하기" },
  ],

  /* ---------- 1. 히어로 (맨 위 큰 화면) ---------- */
  hero: {
    eyebrow: "[모집 안내 한 줄, 예: 2027년 신입 부원 모집 중]",
    title: "결초보은",
    subtitle: "[동아리 한 줄 소개]",
    buttonText: "지원하기",
    // 버튼을 누르면 이동할 곳. "#apply"면 아래 지원 섹션으로, URL이면 구글폼으로 바로 이동
    buttonLink: "#apply",
    // 배경 사진 (여러 장이면 자동으로 넘어감). 비우면 [] → 초록 배경만 표시
    // 실제 사진을 images/ 폴더에 넣고 경로를 바꾸세요. 가로로 긴 사진 추천
    photos: [
      "images/hero-1.svg",
      "images/hero-2.svg",
      "images/hero-3.svg",
    ],
    photoInterval: 6, // 사진이 바뀌는 간격 (초)
  },

  /* ---------- 2. 동아리 소개 ---------- */
  about: {
    label: "ABOUT US",   // 제목 위 작은 영어 글씨 (""로 비우면 안 보임)
    title: "동아리 소개",
    // 문단 하나당 따옴표 한 덩어리
    paragraphs: [
      "[동아리 소개 문단 1]",
      "[동아리 소개 문단 2]",
    ],
    // 숫자 강조 칸 (비어 있으면 표시 안 됨)
    // 예: stats: [ { value: "5기", label: "활동 기수" }, { value: "60+", label: "누적 부원" } ],
    stats: [],
  },

  /* ---------- 3. 동아리 목표 (카드) ---------- */
  goals: {
    label: "OUR GOALS",   // 제목 위 작은 영어 글씨 (""로 비우면 안 보임)
    title: "동아리 목표",
    items: [
      { title: "[목표 1 제목]", desc: "[목표 1 설명]" },
      { title: "[목표 2 제목]", desc: "[목표 2 설명]" },
      { title: "[목표 3 제목]", desc: "[목표 3 설명]" },
    ],
  },

  /* ---------- 4. 로드맵 (01~04 단계) ---------- */
  roadmap: {
    label: "ROADMAP",   // 제목 위 작은 영어 글씨 (""로 비우면 안 보임)
    title: "로드맵",
    subtitle: "[로드맵 한 줄 설명]",
    steps: [
      { period: "[기간]", title: "[1단계 이름]", desc: "[1단계 설명]" },
      { period: "[기간]", title: "[2단계 이름]", desc: "[2단계 설명]" },
      { period: "[기간]", title: "[3단계 이름]", desc: "[3단계 설명]" },
      { period: "[기간]", title: "[4단계 이름]", desc: "[4단계 설명]" },
    ],
  },

  /* ---------- 5. 교육과정 (방학 때 배우는 내용) ---------- */
  curriculum: {
    label: "CURRICULUM",   // 제목 위 작은 영어 글씨 (""로 비우면 안 보임)
    title: "교육과정",
    subtitle: "[교육과정 한 줄 설명, 예: 여름방학 8주 동안 다음 내용을 함께 공부합니다.]",
    courses: [
      { title: "[과목 1]", bullets: ["[배우는 내용]", "[배우는 내용]", "[배우는 내용]"] },
      { title: "[과목 2]", bullets: ["[배우는 내용]", "[배우는 내용]", "[배우는 내용]"] },
      { title: "[과목 3]", bullets: ["[배우는 내용]", "[배우는 내용]", "[배우는 내용]"] },
      { title: "[과목 4]", bullets: ["[배우는 내용]", "[배우는 내용]", "[배우는 내용]"] },
    ],
  },

  /* ---------- 6. 연혁 (최신 연도를 맨 위에) ---------- */
  history: {
    label: "HISTORY",   // 제목 위 작은 영어 글씨 (""로 비우면 안 보임)
    title: "연혁",
    years: [
      { year: "[연도]", events: ["[주요 활동]", "[주요 활동]"] },
      { year: "[연도]", events: ["결초보은 창립"] },
    ],
  },

  /* ---------- 7. 활동 사진 ---------- */
  gallery: {
    label: "GALLERY",   // 제목 위 작은 영어 글씨 (""로 비우면 안 보임)
    title: "활동 사진",
    // src: 사진 경로, caption: 사진 설명 (크게 볼 때 표시됨)
    photos: [
      { src: "images/photo-1.svg", caption: "[사진 설명]" },
      { src: "images/photo-2.svg", caption: "[사진 설명]" },
      { src: "images/photo-3.svg", caption: "[사진 설명]" },
      { src: "images/photo-4.svg", caption: "[사진 설명]" },
      { src: "images/photo-5.svg", caption: "[사진 설명]" },
      { src: "images/photo-6.svg", caption: "[사진 설명]" },
      { src: "images/photo-7.svg", caption: "[사진 설명]" },
      { src: "images/photo-8.svg", caption: "[사진 설명]" },
    ],
  },

  /* ---------- 8. 지원하기 ---------- */
  apply: {
    label: "JOIN US",   // 제목 위 작은 영어 글씨 (""로 비우면 안 보임)
    title: "지원하기",
    lines: [
      "[지원 대상 안내]",
      "[모집 기간]",
      "[선발 절차 안내]",
    ],
    buttonText: "구글폼으로 지원하기",
    formUrl: "#", // ← 실제 구글폼 주소로 바꾸세요
  },

  /* ---------- 9. 푸터 ---------- */
  footer: {
    name: "결초보은",
    email: "[문의 이메일]",
    // SNS 링크 (비어 있으면 표시 안 됨)
    // 예: sns: [ { label: "Instagram", url: "https://instagram.com/아이디" } ],
    sns: [],
    copyright: "© 2026 결초보은. All rights reserved.",
  },
};
