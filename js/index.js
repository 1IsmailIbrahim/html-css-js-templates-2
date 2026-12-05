const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* mobile menu */

const menuBtn = $(".menu-toggle");
const navLinks = $(".nav-links");

const setMenu = (open) => {
  navLinks.classList.toggle("is-open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.innerHTML = `<i class="fa-solid ${open ? "fa-xmark" : "fa-bars"}"></i>`;
};

menuBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  setMenu(!navLinks.classList.contains("is-open"));
});
navLinks.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
document.addEventListener("click", (e) => {
  if (!e.target.closest(".nav")) setMenu(false);
});

/* search overlay */

const search = $(".search");
const openSearch = () => {
  search.hidden = false;
  $("input", search).focus();
};
const closeSearch = () => (search.hidden = true);
$(".search-open").addEventListener("click", openSearch);
$(".search-close").addEventListener("click", closeSearch);
search.addEventListener("click", (e) => e.target === search && closeSearch());
$(".search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  closeSearch();
  location.hash = "portfolio";
});

/* landing slider */

const slides = $$(".slide");
const bullets = $(".bullets");
const count = $(".slide-count b");
const caption = $(".slide-caption");
let current = 0;
let timer = null;

slides.forEach((_, i) => {
  const li = document.createElement("li");
  li.innerHTML = `<button type="button" aria-label="Slide ${i + 1}"><span></span></button>`;
  li.firstChild.addEventListener("click", () => goTo(i));
  bullets.append(li);
});

const goTo = (i) => {
  current = (i + slides.length) % slides.length;
  slides.forEach((s, n) => s.classList.toggle("is-active", n === current));
  $$("li", bullets).forEach((b, n) => b.classList.toggle("is-active", n === current));
  count.textContent = String(current + 1).padStart(2, "0");
  caption.textContent = slides[current].dataset.caption;
  restart();
};

// auto play, the active bullet fills up while it waits
const restart = () => {
  clearInterval(timer);
  timer = setInterval(() => goTo(current + 1), 7000);
};

$(".prev").addEventListener("click", () => goTo(current - 1));
$(".next").addEventListener("click", () => goTo(current + 1));
goTo(0);

/* portfolio filter */

const filters = $$(".filters button");
filters.forEach((btn) =>
  btn.addEventListener("click", () => {
    filters.forEach((b) => b.classList.toggle("is-active", b === btn));
    $$(".work").forEach((work) => {
      const show = btn.dataset.filter === "all" || work.dataset.type === btn.dataset.filter;
      work.hidden = !show;
      if (show) {
        work.classList.remove("is-shown");
        void work.offsetWidth;
        work.classList.add("is-shown");
      }
    });
  }),
);

/* video play / pause */

const video = $(".video video");
const videoBtn = $(".video-toggle");
videoBtn.addEventListener("click", () => {
  if (video.paused) video.play();
  else video.pause();
  const paused = video.paused;
  videoBtn.setAttribute("aria-pressed", paused);
  videoBtn.innerHTML = `<i class="fa-solid ${paused ? "fa-play" : "fa-pause"}"></i>${paused ? "Play" : "Pause"}`;
});

/* counters and skill bars start when they come into view */

const countUp = (el) => {
  const goal = +el.dataset.goal;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min((now - start) / 1600, 1);
    el.textContent = Math.round(goal * (1 - Math.pow(1 - t, 3))).toLocaleString("en-US");
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const onceVisible = (el, fn) =>
  new IntersectionObserver(
    (entries, obs) => {
      if (entries[0].isIntersecting) {
        fn();
        obs.disconnect();
      }
    },
    { threshold: 0.35 },
  ).observe(el);

onceVisible($(".stats"), () => $$(".stats .number").forEach(countUp));
onceVisible($(".skills"), () => $(".skills").classList.add("is-visible"));

/* active nav link follows the section in view */

const sectionObserver = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      $$(".nav-links a").forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
    }),
  { rootMargin: "-45% 0px -50% 0px" },
);
$$("main section[id]").forEach((s) => sectionObserver.observe(s));

/* forms (static site, so just a friendly check) */

const validEmail = (v) => /^\S+@\S+\.\S+$/.test(v);

$(".subscribe-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const note = $(".form-note", form);
  const ok = validEmail(form.elements.mail.value);
  note.textContent = ok ? "You're on the list. See you next month." : "Please enter a valid email.";
  note.classList.toggle("is-error", !ok);
  if (ok) form.reset();
});

$(".contact-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const note = $(".form-note", form);
  const fields = $$("[required]", form);
  let ok = true;
  fields.forEach((f) => {
    const bad = !f.value.trim() || (f.type === "email" && !validEmail(f.value));
    f.classList.toggle("is-invalid", bad);
    if (bad) ok = false;
  });
  note.textContent = ok ? "Thanks! We'll reply within one working day." : "Please fill in every field with a valid email.";
  note.classList.toggle("is-error", !ok);
  if (ok) form.reset();
});

/* back to top */

const toTop = $(".to-top");
addEventListener("scroll", () => toTop.classList.toggle("is-visible", scrollY > 700), { passive: true });
toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeSearch();
    setMenu(false);
  }
});

/* libraries */

new Swiper(".swiper", {
  slidesPerView: 1,
  spaceBetween: 24,
  autoHeight: true,
  pagination: { el: ".swiper-pagination", clickable: true },
});

new WOW({ offset: 60, mobile: true }).init();
