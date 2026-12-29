/* ============================================================
   Hover-to-play cards
   - Mouse / trackpad: play muted preview on hover, pause + rewind on leave.
   - Touch devices (no hover): play the card most in view, one at a time.
   - Reduced motion: no autoplay; the play button still opens the full video.
   ============================================================ */

const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const cards = [...document.querySelectorAll(".card")];

function play(card) {
  const video = card.querySelector(".card__video");
  if (!video) return;
  // preload="none" means nothing has downloaded until this first play
  const p = video.play();
  if (p) p.then(() => card.classList.add("is-playing")).catch(() => {});
}

function stop(card, rewind = true) {
  const video = card.querySelector(".card__video");
  if (!video) return;
  video.pause();
  if (rewind) video.currentTime = 0;
  card.classList.remove("is-playing");
}

if (!reducedMotion) {
  if (canHover) {
    cards.forEach((card) => {
      card.addEventListener("mouseenter", () => play(card));
      card.addEventListener("mouseleave", () => stop(card));
      // keyboard users get the same preview on focus
      card.addEventListener("focusin", () => play(card));
      card.addEventListener("focusout", (e) => {
        if (!card.contains(e.relatedTarget)) stop(card);
      });
    });
  } else {
    // Touch: autoplay whichever card is most visible
    let current = null;
    const ratios = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => ratios.set(e.target, e.intersectionRatio));
        let best = null;
        let bestRatio = 0.6; // must be at least 60% visible
        ratios.forEach((r, card) => {
          if (r > bestRatio) { best = card; bestRatio = r; }
        });
        if (best !== current) {
          if (current) stop(current, false);
          if (best) play(best);
          current = best;
        }
      },
      { threshold: [0, 0.25, 0.5, 0.6, 0.75, 1] }
    );
    cards.forEach((card) => io.observe(card));
  }
}

/* ============================================================
   Lightbox: full video with sound
   ============================================================ */
const lightbox = document.querySelector(".lightbox");
const lbVideo = lightbox.querySelector(".lightbox__video");

function openLightbox(src) {
  cards.forEach((c) => stop(c, false));
  lbVideo.src = src;
  lightbox.showModal();
  lbVideo.play().catch(() => {});
}

function closeLightbox() {
  lbVideo.pause();
  lbVideo.removeAttribute("src");
  lbVideo.load();
  if (lightbox.open) lightbox.close();
}

document.querySelectorAll(".card__play").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openLightbox(btn.closest(".card").dataset.full);
  });
});
document.querySelectorAll(".js-open-showreel").forEach((btn) => {
  btn.addEventListener("click", () => openLightbox(btn.dataset.full));
});
lightbox.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
lightbox.addEventListener("close", closeLightbox); // Esc key

/* ============================================================
   Nav: background on scroll, mobile menu, active link
   ============================================================ */
const nav = document.querySelector(".nav");
const toggle = nav.querySelector(".nav__toggle");

const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", open);
  document.body.style.overflow = open ? "hidden" : "";
});
nav.querySelectorAll(".nav__links a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  })
);

const links = [...nav.querySelectorAll(".nav__links a")];
const sections = links
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) =>
        a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id)
      );
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => spy.observe(s));

/* ============================================================
   Reveal on scroll
   ============================================================ */
const revealTargets = document.querySelectorAll(
  ".section-head, .card, .showreel__text, .about__head, .about__body, .stats > div, .cta__inner"
);
const revealer = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        revealer.unobserve(e.target);
        // drop the stagger delay so later hover transitions are instant
        setTimeout(() => (e.target.style.transitionDelay = ""), 1100);
      }
    });
  },
  { rootMargin: "0px 0px -8% 0px" }
);
revealTargets.forEach((el, i) => {
  el.classList.add("reveal");
  el.style.transitionDelay = `${(i % 2) * 80}ms`;
  revealer.observe(el);
});

/* ============================================================
   Count the stats up when they scroll into view
   Always runs: counting a number is not the kind of motion that
   reduced-motion settings guard against, and it is the point here.
   ============================================================ */
const statsList = document.querySelector(".stats__numbers ul");
const counters = document.querySelectorAll("[data-count]");
const countUp = (el) => {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  const duration = 2200;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
    el.textContent = Math.round(target * eased) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
if (statsList && counters.length) {
  counters.forEach((el) => (el.textContent = "0" + (el.dataset.suffix || "")));
  // all three count together, once the row is properly on screen
  const counterObserver = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      counters.forEach(countUp);
      counterObserver.disconnect();
    },
    { threshold: 0.5 }
  );
  counterObserver.observe(statsList);
}
